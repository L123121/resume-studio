/* 零依赖冒烟测试：在 Node 里用最小 DOM 垫片加载 JS，验证核心逻辑
 * 运行：node test/smoke.js
 */
const path = require('path');

const root = path.resolve(__dirname, '..');
const store = new Map();

global.window = global;
global.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};
global.document = {
  documentElement: { setAttribute() {} },
  head: { appendChild() {} },
  body: { setAttribute() {}, appendChild() {} },
  createElement() {
    return {
      style: {}, dataset: {}, textContent: '',
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
      setAttribute() {}, getAttribute() { return null; }, appendChild() {}, removeChild() {},
      addEventListener() {}
    };
  },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  addEventListener() {}
};

['js/theme.js', 'js/util.js', 'js/i18n.js', 'js/md.js', 'js/store.js', 'js/history.js'].forEach((f) => {
  require(path.join(root, f));
});

let failed = 0;
function check(name, cond, extra) {
  if (cond) {
    console.log('  ok   ' + name);
  } else {
    failed++;
    console.log('  FAIL ' + name + (extra ? '  --> ' + extra : ''));
  }
}

/* 1) Markdown 往返 */
const SAMPLE = `# 张三 | 前端开发
> 138-0000-0000 | a@b.com

## 实习经历 @briefcase
### 某公司 | 前端实习生 | 2026.01 – 至今
- 首屏优化：LCP 从 2.9s 降到 0.6s
- 组件库：沉淀 20 个通用组件

## 项目经历 @code
### 项目甲 | 全栈 | 2026.02 – 至今
#### 技术栈：Vue3 + Vite
- 接入 \`Qdrant\` 做向量检索

## 个人技能 @spark {tags}
- 语言：TypeScript / Python
- 工具：Git / Docker
`;
const d1 = RS.md.parse(SAMPLE);
check('解析出 3 个模块', d1.modules.length === 3, 'got ' + d1.modules.length);
check('模块类型推断正确', d1.modules.map((m) => m.type).join(',') === 'entry,project,tags', d1.modules.map((m) => m.type).join(','));
check('要点前缀拆分', d1.modules[0].items[0].points[0].lead === '首屏优化');
check('tags 拆成键值', d1.modules[2].items[0].k === '语言' && d1.modules[2].items[0].v.length === 2);

const md2 = RS.md.stringify(d1);
const d2 = RS.md.parse(md2);
const sig = (d) => d.modules.map((m) => m.title + ':' + m.type + ':' + m.items.length).join('|');
check('往返结构一致', sig(d1) === sig(d2), sig(d1) + ' vs ' + sig(d2));
check('往返要点数一致', JSON.stringify(d1.modules.map((m) => m.items.map((i) => (i.points || []).length))) ===
  JSON.stringify(d2.modules.map((m) => m.items.map((i) => (i.points || []).length))));

/* 2) 类型互转 */
const mod = JSON.parse(JSON.stringify(d1.modules[1]));
RS.md.convertModuleType(mod, 'tags');
check('project → tags', mod.type === 'tags' && mod.items.length === 1 && mod.items[0].k === '接入' || mod.items[0].k.length > 0, JSON.stringify(mod.items[0]).slice(0, 60));
RS.md.convertModuleType(mod, 'entry');
check('tags → entry', mod.type === 'entry' && Array.isArray(mod.items[0].points));
RS.md.convertModuleType(mod, 'text');
check('entry → text', mod.type === 'text' && mod.items.length === 1 && mod.items[0].points.length > 0);

/* 3) schema 迁移 */
RS.store.load();
const legacy = RS.store.add({ basics: { name: '旧格式' }, modules: [] });
check('无 v 字段按 v0 兼容', legacy.v === 1, 'v=' + legacy.v);
let threw = false;
try { RS.store.migrate({ v: 99 }); } catch (e) { threw = true; }
check('高版本数据被拒绝', threw);

/* 4) 撤销栈 */
RS.history.reset(legacy);
const changedData = JSON.parse(JSON.stringify(legacy));
changedData.basics.name = '改过';
RS.history.push(changedData);
check('有可撤销状态', RS.history.canUndo());
const undone = RS.history.undo();
check('撤销回到旧值', undone && undone.basics.name === '旧格式', undone && undone.basics.name);
const redone = RS.history.redo();
check('重做回到新值', redone && redone.basics.name === '改过', redone && redone.basics.name);

/* 5) 多语言 */
RS.i18n.set('en');
check('英文词典命中', RS.i18n.t('姓名') === 'Name', RS.i18n.t('姓名'));
check('带变量模板', RS.i18n.t('{n} 页 · A4 210 × 297 mm', { n: 3 }) === '3 page(s) · A4 210 × 297 mm', RS.i18n.t('{n} 页 · A4 210 × 297 mm', { n: 3 }));
RS.i18n.set('zh');
check('切回中文', RS.i18n.t('姓名') === '姓名');

console.log(failed ? '\n' + failed + ' 项失败' : '\n全部通过');
process.exit(failed ? 1 : 0);
