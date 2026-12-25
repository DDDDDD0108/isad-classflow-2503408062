# CHANGELOG

## [移除课堂演示待填章节] - 2026-12-25

### Changed
- 按用户要求删除 `07-部署交付.md` §1.5「课堂现场演示与验证记录（待现场填写）」及 §1.4 中现场演示条目。
- `06-测试报告.md` 删除 TC-10 / TC-16 两条现场用例与 §2.2「待课堂现场执行」，口径统一为 14 条自动化用例全部 PASS。
- `README.md`、`ISSUE_SUBMISSION_DRAFT.md`、`04-详细设计.md`、`05-实施成果/README.md`、`05-实施成果/教材嵌入说明.md` 同步移除“待填 / 待执行 / 待补截图”占位表述，主页改「提交说明」。
- `08-AI交互过程证明.md` 追加 A18 记录本次口径调整（不改写 A1–A17 历史记录）。

### Verification
- 全仓库 Markdown 相对链接 0 断链；自动化测试 14/14 PASS。

## [仓库主页定稿] - 2026-12-25

### Changed
- `README.md` 定稿为提交主页：明确主选题为方向 4（2.5 选题示例第 3 项「数字教材内嵌随堂测」，覆盖方向 2、4），主计分 A1 + A4；补齐“PPT 嵌入或数字教材嵌入（+3）”加分对照行；新增“仓库状态（可直接提交主页）”与完整 HTTPS 仓库链接。
- 合规声明改为区分“私有真实名单”与 A17 教师仓库公开发布的选课名单测试数据，与 D8 声明一致；在线站点表述改为“曾发布旧版，完整版以仓库源码为准”，避免误导。
- 同步更新 `05-实施成果/README.md`、`07-部署交付.md`、`06-测试报告.md` §6 与 `ISSUE_SUBMISSION_DRAFT.md`：统一为全 9 章 19 题、75 人名单、图片引用缺失 0 的最终口径。

### Verification
- 全仓库 Markdown 相对链接 29 条，断链 0；`node --check` ×3 通过；`tests/classflow-week15.test.js` 14/14 PASS。
- 全文检索无真实 PAT / 云端密钥 / 完整 sharecode；`wbpk_…` 为教师 v1.0 原有公开 publishableKey，非密钥。

## [教师名单导入] - 2026-12-18

### Added
- 从教师仓库 `DSDH-ar/ISAD` 最新提交 `422684c` 读取公开发布的 `学生记分册639320056861959366.xls`（选课名单测试数据），解析出 75 名学生并生成站点根 `05-实施成果/教材嵌入站点/选课名单.json`，ClassFlow 首次启动可自动载入。
- 同步生成 75 人脱敏版 `data/classroom/ISAD/2026-12-18/roster.json`（学号保留前 4 后 3，班级写入备注），保留现场数据入仓口径。

### Changed
- `data/classroom/ISAD/2026-12-18/MANIFEST.json`：名单行数由 4 改为 75，说明改为"教师新发选课名单75人（学号脱敏、班级写入备注）"。
- D8 四文件追加 A17：如实记录教师公开测试数据的来源、AI 解析过程与"不输入私有名单"边界区分；CHANGELOG 留痕。

### Verification
- SheetJS 解析 75 人；按 A1 规则校验非法学号 / 重复学号 / 缺专业 / 空姓名均为 0；本人学号 `2503408062` 在名单内。
- 站点 `选课名单.json` 与脱敏 `roster.json` 均为 75 条，MANIFEST 行数 75；无 PAT / 云端密钥 / sharecode 写入。

## [全站随堂测扩展] - 2026-12-18

### Added
- 随堂测从 ch08 单章扩展到全部 9 章：`textbook-quiz.js` 题库新增 16 题（共 19 题，逐题对照各章正文要点撰写）；ch01–ch07/ch09 每章 2 个核心小节后插入占位符并加载脚本。
- 补齐教材图片资源：按需复制 `images/` + `media/` 共 1194 张图片，修复正文裂图（839 项图片引用缺失 0）。

### Changed
- 站点首页 `index.html` 文案改为"全 9 章 19 题"，主入口改为教材门户；更新 `教材嵌入说明.md` 与 `04-详细设计.md` §5 的章节范围与核验数据。
- D8 三文件追加 A16，如实记录"完整更新后的网站"诊断（单章 + 裂图）与修复过程；核验记录更新为 19 题与图片完整性。

### Fixed
- 修复线上站点正文图片全部裂图、仅第8章有互动的问题。

## [在线发布] - 2026-12-18

### Added
- `05-实施成果/教材嵌入站点/index.html`：成果门户首页（教材/演示台入口、6 张改进项卡片、访问统计标签）。
- 站点内补齐教师原版章节页（ch01–ch07、ch09、lab-redesign、project-packs、课程实验环境、新手搭建智能体方案.md）与演示台副本，消除章节导航死链。
- 教材改造成果站已发布为在线网站，链接核验可访问；sharecode 仅随回复/现场传递，不写入仓库与 Issue（符合考试红线）。

### Docs
- D8 三文件（根目录正式索引、逐条记录、原始摘录）追加 A15，记录"要一个网站"发布过程；主页 README 增加在线网站入口说明。

## [教材随堂测·方向4] - 2026-12-18

### Added

- `05-实施成果/教材嵌入站点/`：自包含教材改造副本（只读复制教师 `style.css`/`app.js`/`vendor`/`classflow*.js`/`data-export.js`），目录结构与教师站一致。
  - `html教材/ch08.html`：基于教师 ch08 增量插入 3 个随堂测占位符（8.1/8.2/8.5）与脚本引用。
  - `textbook-quiz.js`：随堂测注入脚本——题库、作答（localStorage）、按 id 去重、统计（占比/正确率/空状态）、CSV 导出、脱敏入仓文本；独立挂 `window.CFQuiz`，不覆盖 `ClassFlow`。
  - `html教材/index.html`、`pages/appendix.html`：补齐门户与附录占位页，消除导航死链。
- `05-实施成果/教材嵌入说明.md`：嵌入位置、通信方式、与 app.js/classflow.js 兼容关系、运行与实测步骤、核验输出。

### Changed

- `README.md`、`05-实施成果/README.md`、`07-部署交付.md`、`04-详细设计.md`：把数字教材随堂测列为主成果（方向 4），演示台降为辅助成果；补嵌入路径与兼容说明。
- D8 三文件追加 A14（用户对 A13 方向的纠正），CHANGELOG 留痕。

### Reason

- 用户纠正 A13：要的是考试方向 4「数字教材内嵌随堂测」，而非独立演示台。以脚本注入实现"读到哪、练到哪"，复用 A2/A4/脱敏口径，离线可跑、不碰生产数据。

### Verification

```bash
cd 05-实施成果/教材嵌入站点
node --check textbook-quiz.js && node --check classflow.js && node --check classflow-cloud.js  # exit 0
# Node DOM 桩：3 题渲染 / 去重 / 正确率 50% / 空状态 / CSV BOM 全通过
# 资源引用：ch08/index 的 ../ 引用逐个核对，全部 OK
```

### Pending

- 课堂现场用浏览器打开教材页，按 `教材嵌入说明.md` §4 逐项验证并补截图；不预填"通过"。

---

## [现场演示台] - 2026-12-18

### Added

- `05-实施成果/演示台.html`：**自包含单文件现场演示台**，双击即可运行，无需安装 / 联网 / PAT / sharecode，不写生产数据。6 个交互模块逐项演示 A1 名单校验、A4 统计增强、A2 去重与失败降级、A3 身份摘要校验（独立演示码）、过程化数据入仓脱敏、一键自检（11 项 PASS）。内嵌纯 JS SHA-256，与交付源码同口径。

### Changed

- `README.md`、`05-实施成果/README.md`、`07-部署交付.md`：加入演示台入口与零依赖演示路径说明。

### Reason

- 用户要求“可运行的最终展示成果”。原交付源码依赖教师静态站与云端 SDK，双击无法运行；演示台提供零依赖、可现场逐项演示、可复核的入口，且严格规避生产数据 / 凭据 / sharecode 风险。

### Verification

```bash
# 内嵌 SHA-256 与 Node crypto 对 abc / 中文输入比对：一致
# Node + DOM 桩运行演示台脚本并触发 6 模块：全部符合预期，一键自检 11/11 PASS
```

### Pending

- 需在课堂现场用浏览器打开演示台，按 `07-部署交付.md` §1.5 填写演示记录。

---

## [主页核查补齐] - 2026-12-18

### Added / Changed

- `README.md`：补合规声明（AI 如实声明 + 数据边界）、完整 HTTPS 仓库链接、可点击的 D1–D8 交付物链接、重点方向与加分项对照表、快速复核命令、提交前待办清单；明确主计分两项（A1/A4）与加分项的划分。
- `08-AI交互过程证明.md`（**新增，仓库根目录**）：考试 1.4 清单指定的 D8 正式交付物；此前仅有 `08-AI交互过程证明/` 子目录版，按清单核对会被判为 D8 缺失（−5）。含 A1–A12 时间线、人机分工、采纳/弃用与核验记录。
- `08-AI交互过程证明/08-AI交互过程证明.md`：改为纯导航副本，指向根目录正式文件，避免两处索引不同步。
- `08-AI交互过程证明/week14-2026-12-11.md`、`raw-session-excerpt.md`：追加 A12 逐条记录与核验。
- `ISSUE_SUBMISSION_DRAFT.md`、`07-部署交付.md`：D8 证明路径统一改为根目录 `08-AI交互过程证明.md`。

### Reason

- 用户要求核查主页遗漏与可优化项；逐条对照考试 1.2 / 1.4 / 4.6 / 4.7 后修正，其中根目录 D8 缺失属真实交付物遗漏，AI 声明未在首页展示属一票否决风险的可视性短板。

### Verification

```bash
# README 相对链接逐项核对：全部指向仓库内真实文件/目录，无断链
# git ls-tree -r HEAD --name-only 与 D1–D8 清单对照：8 项齐全
```

### Pending

- 现场演示与 Issue 提交仍为待办，不因本次文档补齐而改变。

---

## [Week 16] - 2026-12-18

### Added

- `06-测试报告.md`：16 条测试用例（14 条已自动化执行 + 2 条待现场）、2 个缺陷报告、6 项回归检查。
- `07-部署交付.md`：交付流程、数据入仓约定、sharecode 传递要求、Issue 提交方式、回滚、4+ 监控指标、时间日志、AI 归档确认。
- `08-AI交互过程证明/08-AI交互过程证明.md`：D8 总索引（时间线、人机分工、采纳/弃用、核验）。
- `08-AI交互过程证明/raw-session-excerpt.md`：用户消息逐字摘录附件。
- `ISSUE_SUBMISSION_DRAFT.md`：Issue 标题/正文草稿与提交前检查清单。

### Changed

- `05-实施成果/tests/classflow-week15.test.js`：扩充至 14 条自动化用例，全部 PASS。
- `05-实施成果/README.md`、`CHANGELOG.md`：同步更新测试输出为 14/14。
- `08-AI交互过程证明/week14-2026-12-11.md`：追加 A11 与 Week 16 核验记录。
- `README.md`：D6–D8 状态更新为已完成，附 Issue 草稿说明。

### Verification

```bash
node tests/classflow-week15.test.js   # 14/14 PASS
git status -sb                       # 与 origin/main 同步
```

### Pending

- 课堂现场演示与验证记录（D7 §1.5 / Issue 正文“待填”字段）必须由本人现场补填，不得预填。

---

## [Week 15] - 2026-12-18

### Added

- `04-详细设计.md`：ER 图、`cf_classroom` DDL、课堂数据入仓字段规范、两张时序图、线框与状态图、安全/公平性设计。
- `05-实施成果/data-export.js`：名单脱敏 JSON、弹幕/答卷 CSV、题目 JSON、清单生成模块。
- `05-实施成果/tests/classflow-week15.test.js`：14 条 Node 自动化测试（Week 16 扩充）。
- `data/classroom/ISAD/2026-12-18/`：样本过程化课堂数据（名单、弹幕、题目、答卷、清单），学号脱敏。
- `05-实施成果/README.md`：实现说明、验证命令与运行输出、兼容性说明。

### Changed

- `05-实施成果/classflow.js`（基于教师 v1.0 副本）
  - 新增 `validateRoster()`：重复/非法学号按行号拦截，专业为空填“未填写”。
  - `renderPreview()`：显示有效/跳过统计与逐行问题提示，异常行高亮。
  - `confirmImport()` / `showImportSuccess()`：按实际列映射校验，展示成功/跳过汇总与明细。
  - `showStats()`：新增各选项占比、正确率、空状态；新增 CSV 导出入口。
  - `startLiveSync()`：按 id 去重（`seenDm`/`seenQ`）、页面可见补拉、连续失败降级、防定时器叠加。
- `05-实施成果/classflow-cloud.js`（基于教师 v1.0 副本）
  - `fetchQuestions()` select 增加 `answer_index`，支撑正确率计算。
  - `poll()` 增加 `running` 防叠加、连续 3 次失败停止并回调 `onError`。
  - 教师码改为 `teacherCodeHash`（SHA-256）+ `teacherSalt`，`checkTeacherCode()` 异步摘要比对；`enterLive()` 改为 Promise 流程。
- `README.md`：更新交付物状态，Week 15 部分标记完成。

### Reason

- 对应考试 A1（名单健壮性）、A4（统计增强）、A2（互动可靠性）三项改进；第三项用于加分。
- 补齐重点方向 1「过程化课堂数据保存在 GitHub 仓库」的文本规范与样本。
- 学生仓库原先不含 ClassFlow 源码，因此以教师 v1.0 只读副本为基线增量开发，不改动教师线上生产分支。

### Verification

```bash
cd 05-实施成果
node --check classflow.js          # exit 0，无输出
node --check classflow-cloud.js    # exit 0，无输出
node --check data-export.js        # exit 0，无输出
node tests/classflow-week15.test.js
```

测试结果：

```text
PASS  TC-01 重复学号给出行号并跳过
PASS  TC-04 专业为空填未填写并标记
PASS  TC-06 消息按 id 去重
PASS  TC-09 答题统计 CSV 含占比与正确率
PASS  TC-12 入仓学号脱敏且不含明文
PASS  TC-02 非法学号给出行号并跳过
PASS  TC-03 空行跳过并计入汇总
PASS  TC-05 追加模式拦截已有学号
PASS  TC-08 无作答统计导出空状态
PASS  TC-11 名单入仓 JSON 不含明文学号
PASS  TC-14 v1.0 名单解析保持兼容
PASS  TC-15 回归：名单 JSON 状态字段保持 v1.0 口径
PASS  TC-13 教师码无明文且仅存 SHA-256 摘要
PASS  TC-07 poll 连续 3 次失败自动停止并回调降级

ALL PASS: 14 cases
```

### Data Archiving

- 路径：`data/classroom/{room}/{date}/`
- 格式：JSON（名单、题目、清单）+ CSV UTF-8 BOM（弹幕、答卷）
- 字段：见 `04-详细设计.md` §1.3
- 提交频率：每堂课后一次，课堂结束 1 分钟内完成导出说明
- 隐私：学号脱敏为 `2503****062`；不提交 PAT / 云端密钥；真实名单不输入公共 AI

---

## [Week 14] - 2026-12-11

- 新增 `01-规划与可行性.md`、`02-需求分析.md`、`03-总体设计.md`。
- 新增 `08-AI交互过程证明/week14-2026-12-11.md`。
- 提交仓库迁移至 `DDDDDD0108/isad-classflow-2503408062`。
