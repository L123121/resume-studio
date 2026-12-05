# 简历工坊 Resume Studio

本地运行、无水印、数据不出浏览器的简历工具。**双击 `index.html` 就能用**，不需要安装、不需要联网、不需要服务器。

它把三个开源项目的优点合到一起：

| 来源 | 借鉴了什么 | 在这里的体现 |
|---|---|---|
| [CyC2018/Markdown-Resume](https://github.com/CyC2018/Markdown-Resume) | Markdown 当内容源、独立图标资源、浏览器打印导出 PDF | 「Markdown」标签页直接写简历；`js/icons.js` + `assets/icons/*.svg` 图标可单独替换；导出 PDF 走浏览器打印 |
| [cosolar/miniwho](https://github.com/cosolar/miniwho)（极简简历） | 结构化模块、公司 logo 徽标栏、A4 真实分页、无水印、数据归自己 | 18 个预设模块、条目左侧 logo 徽标（没图就用公司首字）、屏幕断页 = PDF 断页、全部数据存在本机 localStorage |
| [Xichun123/resume](https://github.com/Xichun123/resume) | 多份简历本地管理、实时预览、JSON 导入导出备份、多种导出 | 顶栏切换/新建/复制/删除、边改边预览、导出 PDF / 单文件 HTML / Markdown / JSON、导入与全量备份 |

## 目录

```
resume-studio/
├─ index.html          入口，双击打开
├─ css/app.css         界面（外壳）样式
├─ js/
│  ├─ icons.js         图标表（内联 SVG，导出单文件时用）
│  ├─ theme.js         简历纸张样式 + 4 套主题 + 打印规则（以字符串持有，便于内联导出）
│  ├─ util.js          小工具
│  ├─ i18n.js          界面中英切换（中文原文直接当 key）
│  ├─ md.js            Markdown ⇄ 结构化数据
│  ├─ sample.js        示例简历（Markdown 原文）
│  ├─ store.js         多份简历的本地存储 + 版本迁移
│  ├─ history.js       撤销/重做 + 自动快照
│  ├─ render.js        数据 → 简历 DOM
│  ├─ paginate.js      A4 真实分页
│  ├─ editor.js        左侧编辑面板
│  └─ app.js           编排：预览 / 保存 / 导出 / 导入
├─ test/               零依赖校验（structure / smoke），CI 与本地共用
├─ .github/workflows/ci.yml  push / PR 跑 lint + 校验
├─ eslint.config.js    只查错不改风格
├─ package.json        仅 devDependencies: eslint
├─ assets/icons/*.svg  同一批图标的独立文件，方便复用或替换
└─ examples/           本地样例（界面截图、导出 PDF），二进制文件未纳入仓库
```

## 怎么用

1. 双击 `index.html`。首次打开会自动载入示例简历。
2. **表单**标签页：改基本信息、拖动模块排序、勾选显示/隐藏、点一行编辑条目；要点一行一条，`前缀：正文` 会自动把前缀加粗。
3. **Markdown**标签页：直接写全文，右侧实时预览。
4. **样式**标签页：换主题（经典蓝 / 墨黑 / 墨绿 / 石墨灰）、调字号、行距、页边距、页码开关。
5. 误操作不用怕：`Ctrl+Z` / `Ctrl+Shift+Z`（或顶栏 ↶ ↷）撤销重做；「样式」页底部有最近 5 份自动快照，可一键恢复。模块类型也能就地切换（经历条目 / 项目块 / 技能标签 / 纯要点），切换会重组条目结构。
6. 右上角语言按钮可切换界面**中文 / English**（只切界面，简历内容不动）。
7. 导出：
   - **导出 PDF**：点「导出 PDF」或 Ctrl/⌘+P → 目标选「另存为 PDF」，**边距选「无」、缩放 100%、勾选「背景图形」**。纸张已是 A4 210×297mm，屏幕上的断页就是 PDF 的断页。
   - **导出 HTML**：一个自包含文件（样式和数据都内联），发给谁都能直接打开或打印。
   - **导出 Markdown / JSON**：留档、版本管理、迁移。
   - **导入 JSON / 备份全部**：换电脑时用备份文件恢复。

## Markdown 语法

```md
# 姓名 | 求职意向
> 电话 | 邮箱 | GitHub | 城市
![photo](证件照路径)

## 实习经历 @briefcase
### 公司 | 职位 | 2026.03 – 2026.05
![logo](logo 路径)
- 负责的模块：做了什么、怎么做的、结果（带数字最好）

## 项目经历 @code
### 项目名 | 一句话标签 | 2026.04 – 至今
#### 副标题
- 背景：……

## 个人技能 @spark {tags}
- 编程语言：TypeScript / Python / Go
```

说明：

- `@icon` 选图标：`briefcase` `code` `cap` `users` `spark` `award` `cert` `book` `trophy` `globe` `link` `chat` `user` `heart` `dot`。
- 要点里可以用 `` `行内代码` `` 标出技术名词，渲染成灰底小标签（如 `Qdrant`、`Recall@5`）。
- `{类型}` 可省略，会按标题自动猜：含「项目/开源/科研」→ project，含「技能/语言/兴趣」→ tags，含「获奖/证书/论文/评价」→ text，其余 entry。出现 `####` 副标题也会升级为 project。
- logo 留空时用公司首字生成徽标；填了图片路径或 data URI 就显示真 logo（表单里可直接选图，自动缩放后存进本地数据）。

## 分页规则

- 一页放不下时，先在**条目内部拆要点**：上面留能放下的，剩下的续到下一页并标「（续）」，不会出现「上一页大片留白、下一页只放一节」。
- 只有 1 条要点（或没有要点）的块拆不开，整块挪到下一页，并把分区标题一起带走，避免标题孤立在页尾。
- 单条要点比一整页还长时无法拆分：该条目会加虚线框、顶栏出现 ⚠ 提示，导出前还会二次确认，不会让你「以为导出成功其实被裁切」。

## 开发与校验

纯静态项目，改完直接刷新页面即可，无需构建。仓库带一套零依赖的校验和 CI：

```bash
npm run lint             # ESLint（只有这一项需要 npm install）
npm test                 # = structure + smoke；应用本身零依赖
node test/structure.js   # 入口页引用完整性、图标资源、关键锚点
node test/smoke.js       # Markdown 往返、类型互转、版本迁移、撤销栈、中英词条
```

`.github/workflows/ci.yml` 在 push / PR 时跑：全部脚本 `node --check` → 结构检查 → 逻辑冒烟。本地不装任何依赖也能跑。

## 窄屏（手机 / 平板）

- 宽度 ≤ 900px 自动切换成单列：顶栏换成多行，出现「编辑 / 预览」开关，两个区域互斥显示，不再挤在一屏。
- 预览按屏宽自动缩放（`zoom`），可双指放大查看细节。
- 模块排序用 ↑ ↓ 按钮（HTML5 拖拽在触屏上不生效，属已知取舍）。

## 已知限制

- 数据存在浏览器 localStorage（约 5MB 上限）。插图过多或过大时保存会失败并提示，压缩后再试即可。
- 打印时若不勾「背景图形」，公司条的浅色底和主题色会丢失。
- 超长要点（比一页还长）请手动拆成两条，程序无法自动切分单段文字。
- 浏览器：Chrome / Edge 100+、Safari 16+ 直接可用；Firefox 126+ 支持 `zoom`，更老的 Firefox 会自动回退成 `transform` 缩放（居中已修正）。未在真实 Firefox / Safari 上跑过打印，只用 Chromium 内核验证。
- 换浏览器或清空站点数据会丢数据，重要版本请用「备份全部」留档。
