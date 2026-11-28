/* Moves top-level functions of a version's core (the body of its start()) into a module's api(c) without changing what
   they do (docs/plans/engine-migration.md). The moved code reads the core's names through the module context:
   - a core `let` (a binding the core reassigns: dragState, pointerStart, data, ...) becomes `<ctx>.name`, a live
     getter / setter of the context, so both sides see every change;
   - any other core name (a function or const) is taken once from the context in a `const {...} = <ctx>` line;
   - the moved functions call each other directly.
   The core keeps a one-line function of each moved name that calls the module's api, so its own code, its other
   modules and the context's getters keep working. The context object (kkScope, ...) gains the getters and setters the
   moved code needs.
     node docs/tools/core-move.cjs <core.js> <module.js> <module id> <api function name> <name,name,...> [--ctx kkc] [--dry]
   Needs TypeScript's parser (npm i -g typescript) for the scope analysis. */
const fs = require('node:fs'), path = require('node:path'), {execSync} = require('node:child_process');
const ts = require(path.join(execSync('npm root -g').toString().trim(), 'typescript'));

const [corePath, modulePath, moduleId, apiName, nameList, ...flags] = process.argv.slice(2);
const CTX = flags.includes('--ctx') ? flags[flags.indexOf('--ctx') + 1] : 'kkc';
const DRY = flags.includes('--dry');
const names = nameList.split(',').map(s => s.trim()).filter(Boolean);
let core = fs.readFileSync(corePath, 'utf8');
const sf = ts.createSourceFile(corePath, core, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);

// The core's start() and its top-level statements.
let start = null;
(function find(n) { if (!start && ts.isFunctionDeclaration(n) && n.name?.text === 'start') start = n; else ts.forEachChild(n, find); })(sf);
if (!start) throw new Error('no function start() in ' + corePath);
const top = start.body.statements;
const declared = new Map();   // name -> {kind: 'let' | 'const' | 'function', node}
for (const st of top) {
  if (ts.isFunctionDeclaration(st) && st.name) declared.set(st.name.text, {kind: 'function', node: st});
  else if (ts.isVariableStatement(st)) {
    const kind = st.declarationList.flags & ts.NodeFlags.Let ? 'let' : st.declarationList.flags & ts.NodeFlags.Const ? 'const' : 'let';
    for (const d of st.declarationList.declarations) for (const id of bindingNames(d.name)) declared.set(id, {kind, node: st});
  }
}
function bindingNames(b) {
  if (ts.isIdentifier(b)) return [b.text];
  const out = [];
  for (const el of b.elements || []) if (!ts.isOmittedExpression(el)) out.push(...bindingNames(el.name));
  return out;
}

// The statements to move, each whole (a statement declaring several names moves only if all of them are listed).
const moving = [];
for (const name of names) {
  const d = declared.get(name);
  if (!d) throw new Error(`${name}: not a top-level declaration of start()`);
  if (d.kind === 'let') throw new Error(`${name}: a let; the core keeps its state`);
  if (!moving.includes(d.node)) moving.push(d.node);
}
for (const st of moving) if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) for (const n of bindingNames(d.name)) if (!names.includes(n)) throw new Error(`${n} shares a statement with a moved name`);
moving.sort((a, b) => a.pos - b.pos);
const movedNames = new Set(names);

// Which names a node's scope declares locally between it and start()'s body.
function declaresIn(node, name) {
  const params = fn => fn.parameters?.some(p => bindingNames(p.name).includes(name));
  if (ts.isFunctionLike(node) && params(node)) return true;
  if ((ts.isFunctionExpression(node) || ts.isFunctionDeclaration(node)) && node.name?.text === name && node !== start) return ts.isFunctionExpression(node);
  if (ts.isCatchClause(node) && node.variableDeclaration && bindingNames(node.variableDeclaration.name).includes(name)) return true;
  if ((ts.isForStatement(node) || ts.isForOfStatement(node) || ts.isForInStatement(node)) && node.initializer && ts.isVariableDeclarationList(node.initializer) && node.initializer.declarations.some(d => bindingNames(d.name).includes(name))) return true;
  const stmts = ts.isBlock(node) || ts.isSourceFile(node) ? node.statements : ts.isFunctionLike(node) && node.body && ts.isBlock(node.body) ? node.body.statements : null;
  if (stmts) for (const st of stmts) {
    if (ts.isFunctionDeclaration(st) && st.name?.text === name) return true;
    if (ts.isVariableStatement(st) && st.declarationList.declarations.some(d => bindingNames(d.name).includes(name))) return true;
    if (ts.isClassDeclaration(st) && st.name?.text === name) return true;
  }
  return false;
}
// The identifiers of a moved statement that mean a core binding.
function coreRefs(st) {
  const refs = [];
  (function walk(n) {
    if (ts.isIdentifier(n) && declared.has(n.text) && !movedNames.has(n.text)) {
      const p = n.parent;
      const isProp = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || ((ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p)) && p.name === n) || (ts.isBindingElement(p) && p.propertyName === n) || ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p);
      const isDecl = (ts.isVariableDeclaration(p) && p.name === n) || (ts.isParameter(p) && p.name === n) || (ts.isBindingElement(p) && p.name === n) || ((ts.isFunctionDeclaration(p) || ts.isFunctionExpression(p)) && p.name === n);
      if (!isProp && !isDecl) {
        let shadowed = false;
        for (let a = n.parent; a && a !== st; a = a.parent) if (declaresIn(a, n.text)) { shadowed = true; break; }
        if (!shadowed && ts.isFunctionDeclaration(st) && st.parameters.some(pp => bindingNames(pp.name).includes(n.text))) shadowed = true;
        if (!shadowed) refs.push({node: n, shorthand: ts.isShorthandPropertyAssignment(p)});
      }
    }
    ts.forEachChild(n, walk);
  })(st);
  return refs;
}

// The moved text, with the core's lets read through the context.
const usedNames = new Set(), letNames = new Set();
const pieces = [];
// A section header of the core (a `// ---- … ----` line) above a moved statement stays in the core.
const keepLead = st => { const lead = core.slice(st.getFullStart(), st.getStart()); const i = lead.search(/\n[ \t]*\/\/ ----[^\n]*----[^\n]*\n(?![\s\S]*\/\/ ----)/); return i < 0 ? st.getFullStart() : st.getFullStart() + lead.indexOf('\n', i + 1); };
for (const st of moving) {
  const start0 = keepLead(st), end0 = st.getEnd();
  let text = core.slice(start0, end0);
  if (new RegExp(`\\b${CTX}\\b`).test(text)) throw new Error(`the moved code already uses the name ${CTX}; pass --ctx another`);
  const edits = [];
  for (const r of coreRefs(st)) {
    const name = r.node.text, kind = declared.get(name).kind;
    if (kind === 'let') { letNames.add(name); edits.push({at: r.node.getStart() - start0, len: name.length, text: r.shorthand ? `${name}: ${CTX}.${name}` : `${CTX}.${name}`}); }
    else usedNames.add(name);
  }
  edits.sort((a, b) => b.at - a.at);
  for (const e of edits) text = text.slice(0, e.at) + e.text + text.slice(e.at + e.len);
  pieces.push({st, text});
}

// The module: api(c) with the moved code; the spec gains api.
const indent = (text, from, to) => text.split('\n').map(l => l.startsWith(' '.repeat(from)) ? ' '.repeat(to) + l.slice(from) : l).join('\n');
const body = pieces.map(p => indent(p.text.replace(/^\n+/, '\n'), 4, 4)).join('');
const uses = [...usedNames].sort();
const wrapLine = list => { const out = []; let line = '    const {'; for (const n of list) { const add = (line.endsWith('{') ? '' : ', ') + n; if ((line + add).length > 112) { out.push(line + ','); line = '      ' + n; } else line += add; } out.push(line + `} = ${CTX};`); return out.join('\n'); };
const apiCode = `
  /* Moved from ${path.basename(corePath)} (docs/tools/core-move.cjs): the core calls these through ${apiName}(c). The
     core's changing bindings (${[...letNames].sort().join(', ') || 'none'}) are read through the context. */
  function ${apiName}(${CTX}) {
${uses.length ? wrapLine(uses) : ''}${body}
    return {${names.join(', ')}};
  }
`;

let mod = fs.readFileSync(modulePath, 'utf8');
const specMatch = /\n  const spec = \{\n/.exec(mod);
if (!specMatch) throw new Error('no `const spec = {` in ' + modulePath);
const specText = mod.slice(specMatch.index), oldApi = /\n    api: c => (.+),\n/.exec(specText);
mod = mod.slice(0, specMatch.index) + apiCode + (oldApi
  // A spec that already has an api gets this one's functions too.
  ? specText.replace(oldApi[0], `\n    api: c => Object.assign(${oldApi[1].startsWith('Object.assign(') ? oldApi[1].slice(14, -1) : oldApi[1]}, ${apiName}(c)),\n`)
  : specText.replace('\n  const spec = {\n', `\n  const spec = {\n    api: c => ${apiName}(c),\n`));

// The core: each moved statement becomes a call into the module's api.
const calls = moving.map(st => ({st, text: (ts.isFunctionDeclaration(st) ? [st.name.text] : st.declarationList.declarations.flatMap(d => bindingNames(d.name)))
  .map(n => `    function ${n}(...args) { return KK.module('${moduleId}').api(storeContext()).${n}(...args); }`).join('\n')}));
let out = core;
for (const {st, text} of [...calls].reverse()) {
  const from = keepLead(st);
  out = out.slice(0, from) + '\n' + text + out.slice(st.getEnd());
}
// The context gains what the moved code reads.
const scopeStart = out.indexOf('const kkScope = {');
if (scopeStart < 0) throw new Error('no kkScope');
const scopeEnd = out.indexOf('\n    };', scopeStart);
const scopeText = out.slice(scopeStart, scopeEnd);
const has = (kind, n) => new RegExp(`\\b${kind} ${n}\\(`).test(scopeText) || (kind === 'get' && new RegExp(`[{,]\\s*${n}\\s*[:,}]`).test(scopeText));
const add = [];
for (const n of [...usedNames, ...letNames].sort()) if (!has('get', n)) add.push(`get ${n}() { return ${n}; }`);
for (const n of [...letNames].sort()) if (!has('set', n)) add.push(`set ${n}(value) { ${n} = value; }`);
if (add.length) out = out.slice(0, scopeEnd) + ',\n      // For ' + path.basename(modulePath) + "'s " + apiName + '.\n      ' + add.join(', ') + out.slice(scopeEnd);

console.log(`moved ${names.length} names (${pieces.reduce((s, p) => s + p.text.split('\n').length, 0)} lines) into ${path.basename(modulePath)} ${apiName}; uses ${uses.length} core names, ${letNames.size} lets (${[...letNames].join(', ')}); context +${add.length}`);
if (DRY) { console.log(apiCode.slice(0, 3000)); process.exit(0); }
fs.writeFileSync(corePath, out);
fs.writeFileSync(modulePath, mod);
