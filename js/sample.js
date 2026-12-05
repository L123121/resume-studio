/* 示例简历 —— 用 Markdown 写（同时验证 md 解析链路）。
 * 「载入示例」会把这段文本解析成结构化数据。 */
(function () {
  window.RS = window.RS || {};
  window.RS.SAMPLE_MD = `# 你的名字 | 前端开发 / AI Agent 开发（2026 校招）
> 电话 138-0000-0000 | 邮箱 you@example.com | GitHub github.com/yourname | 北京 · 可实习 6 个月

## 实习经历 @briefcase

### 作业帮教育科技（北京）有限公司 | Agent 开发实习生 | 2026.03 – 2026.05
- 多工具编排与异步拆解：把「素材 → 剪辑脚本」的链路拆成可编排的任务图，统一多工具调度与异步执行，去掉单点串行等待。
- 状态机与幂等重试：为长链路任务设计状态机，明确「已完成 / 可重试 / 需人工复核」三种终态，消除重复执行带来的脏数据。
- 兼容性与成功率：处理不同编码 / 渲染环境的不兼容分支并给出降级路径，端到端成功率从初始不足 80% 提升至 98%。

### 腾讯科技（深圳）有限公司 | 前端开发实习生 | 2025.04 – 2025.10
- 前端体系化监控建设：为提升用户体验，设计并完善前端监控体系（错误采集 → 聚合 → 归因），为问题定位与用户行为研究提供支撑。
- 订阅发布流程改造：把事件订阅与发布的行流程抽象为串行编排，模块配置转化为串行执行链路，减少隐式依赖。
- 业务支撑：累计完成线上问题紧急修复、功能缺陷排查及新组件开发（智能客服结果会话、C 端图文公告组件）等 120 项基础运维与产品迭代任务，保障产品稳定性、可用性与功能完整性。

## 项目经历 @code

### Knowledge-CI 研发知识治理 | AI Coding 研发知识治理 MVP | 2026.04 – 至今
#### 面向 AI Coding 的研发知识治理基础 MVP
- 背景：AI Agent 高频修改代码后产生 Knowledge Drift、Knowledge Debt 与 Knowledge Loss，本项目降低 Agent 基于过期知识或缺设计背景误改代码的概率。
- 特殊设计发现与知识沉淀：基于 AST、依赖图和命名规则识别 Magic Number、硬编码路径、长期 TODO、定时器配置、操作符敏感逻辑，以及 adapter / mapper / bridge / compat / legacy 等高知识密度模块；引入 LLM Question Generator 生成设计意图、业务规则、生命周期与风险类追问，沉淀为结构化 Knowledge Claim。
- 知识状态与影响分析：把历史设计、业务规则和兼容逻辑抽象为 Knowledge Claim，记录 Source Anchor、关联代码、证据链、置信度与 verified / stale / conflict / deprecated 状态；实现 PatchRequest → KnowledgePatch 的增量评估链路。
- 风险分级与工具接入：结合语义变更类型、命中的 Knowledge Claim、模块耦合度与影响面设计低 / 中 / 高风险规则；接入 Claude Code PreToolUse Hook，在 Edit / Write 等写操作前返回 allow / warn / confirm / block 决策。
- 评测验证：基于同一项目、同一知识文档与相同任务清单构建 worktree 对照实验，系统累计发现并结构化 32 条特殊设计约束，任务命中 19 次关键设计风险；正确率由 62.5% 提升至 81.3%，平均修改次数由 7.8 次下降至 5.1 次。

## 教育背景 @cap

### 某某大学 | 计算机科学与技术 · 本科 | 2022.09 – 2026.06
- GPA 3.8 / 4.0（专业前 10%），主修数据结构、操作系统、编译原理、计算机网络。

## 个人技能 @spark {tags}
- 编程语言：TypeScript / Python / Go / SQL
- 前端：React / Vue 3 / Vite / Node.js / 性能优化
- AI 工程：Agent 编排 / RAG / Prompt 与 Tool 设计 / 评测闭环
- 工具：Git / Docker / Playwright / Chrome DevTools
`;
})();
