/* 结构检查：入口页引用的文件都在、每个脚本都被引用、图标资源齐全
 * 运行：node test/structure.js
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log('  ok   ' + name);
  else { failed++; console.log('  FAIL ' + name + (extra ? '  --> ' + extra : '')); }
}

/* 1) 引用存在的文件 */
const refs = [
  ...html.matchAll(/<script[^>]+src="([^"]+)"/g),
  ...html.matchAll(/<link[^>]+href="([^"]+)"/g)
].map((m) => m[1]);

refs.forEach((r) => {
  check('存在 ' + r, fs.existsSync(path.join(root, r)));
});

/* 2) 每个 js 都被引用 */
const jsFiles = fs.readdirSync(path.join(root, 'js')).filter((f) => f.endsWith('.js'));
const missing = jsFiles.filter((f) => !refs.includes('js/' + f));
check('js 目录共 ' + jsFiles.length + ' 个文件', jsFiles.length >= 8);
missing.forEach((f) => check('index.html 引用了 js/' + f, false, '未在入口页出现'));

/* 3) 图标表与 assets 一致 */
global.window = global;
global.document = { head: { appendChild() {} }, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }) };
require(path.join(root, 'js/icons.js'));
const iconNames = Object.keys(RS.ICONS);
check('图标表非空', iconNames.length >= 10, iconNames.length + ' 个');
iconNames.forEach((n) => {
  check('assets/icons/' + n + '.svg 存在', fs.existsSync(path.join(root, 'assets/icons/' + n + '.svg')));
});

/* 4) 必填锚点还在（防止重构时把关键节点删掉） */
['id="pages"', 'id="flow-body"', 'id="pv-info"', 'id="md-editor"', 'id="tab-form"', 'id="tab-style"'].forEach((anchor) => {
  check('入口页包含 ' + anchor, html.indexOf(anchor) >= 0);
});

console.log(failed ? '\n' + failed + ' 项失败' : '\n全部通过');
process.exit(failed ? 1 : 0);
