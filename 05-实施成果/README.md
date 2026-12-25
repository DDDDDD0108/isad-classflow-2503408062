# 05 实施成果说明（Week 15）

- **学号 / 姓名**：2503408062 / 邢杜鑫
- **实现日期**：2026-12-18
- **成果形态**：改进现有网页端；本目录为可运行源码副本，使用方式与教师 v1.0 一致（放到静态站根目录下加载）。

## 0. 现场演示入口

### 0.1 主成果：数字教材随堂测（方向 4）

- **文件**：`教材嵌入站点/html教材/ch01.html` ~ `ch09.html` + `教材嵌入站点/textbook-quiz.js` + 站点根 `选课名单.json`（75 人），配套说明见 `教材嵌入说明.md`。
- **运行**：`cd 教材嵌入站点 && python -m http.server 8000`，浏览 `http://localhost:8000/html教材/index.html` 任选章节；也可直达 `http://localhost:8000/html教材/ch08.html`。
- **能力**：全 9 章正文核心小节后共嵌 19 题，作答后显示占比与正确率、可导出 CSV、可查看脱敏入仓文本；空状态显示"不可计算"。与 `app.js` / `classflow.js` 的 dock 共存，不覆盖 `window.ClassFlow`；ClassFlow 首次启动自动载入教师新发 75 人名单。
- **边界**：本地 localStorage 存储，不联网、不写云端生产数据。

### 0.2 辅助成果：改进项演示台

- **文件**：`05-实施成果/演示台.html`（单文件、自包含、无需安装依赖）。
- **运行**：直接双击用浏览器打开；也可在目录内执行 `python -m http.server 8000` 后访问 `http://localhost:8000/演示台.html`。
- **能力**：6 个交互模块逐项演示 A1 名单校验、A4 统计增强、A2 去重/降级、A3 摘要校验（演示码）、数据入仓脱敏、一键自检（11 项 PASS）。
- **边界**：全部逻辑在本机执行，**不联网、不加载云端 SDK、不写生产数据、不需要 PAT / sharecode**；A3 用独立演示码与演示盐值，与生产教师码无关。
- **与源码一致性**：演示台内嵌的 `validateRoster` / `dedupeMessages` / `exportStatsCsv` / `maskSid` / SHA-256 比对逻辑与交付源码同口径；SHA-256 实现对 `abc` 与中文输入均与 Node `crypto` 标准输出一致。

## 1. 基线来源与改动范围

| 文件 | 来源 | 处理方式 |
| --- | --- | --- |
| `classflow.js` | 教师仓库 `DSDH-ar/ISAD` v1.0（1143 行） | 复制后增量修改：A1 名单校验、A4 统计增强、A2 同步去重/降级、统计 CSV 导出 |
| `classflow-cloud.js` | 同上（208 行） | 复制后增量修改：`fetchQuestions` 增加 `answer_index` 列；`poll()` 增加连续失败阈值与防叠加；教师码改为 SHA-256 摘要校验 |
| `data-export.js` | 本期新增 | 过程化课堂数据文本化：名单脱敏 JSON、弹幕/答卷 CSV、题目 JSON、清单 |
| `tests/classflow-week15.test.js` | 本期新增 | Node 自动化测试，覆盖校验、去重、CSV、脱敏、失败降级 |

> 未修改教师线上生产分支；未向线上云端生产数据写入/删除。验证使用纯 Node mock 与仓库内样本数据。

## 2. 四项改进实现说明（A1/A4/A2 + A3 加分）

### A1 名单导入健壮性

- `validateRoster(parsed, mapping, existingSids)`：统一处理空行、非法学号（非 8–12 位数字）、重复学号、专业为空。
- `renderPreview()`：预览头部显示“识别 N 行 / 有效 X 行 / 跳过 Y 行”；校验提示列出全部问题的行号与原因；非法行浅红底、专业空行黄底，预览前 8 行。
- `confirmImport()` / `showImportSuccess()`：按当前列映射（而非猜测映射）做最终校验，完成时展示“成功 N 行 / 跳过 M 行”及跳过明细。
- 专业为空写入“未填写”，不再留空口径。

### A4 答题统计增强

- `showStats()` 并行拉取答卷与题目元数据，计算各选项人数、占比、正确率；无作答时显示空状态文案，不再把 0 人误读为全员答错。
- `exportStatsCsv()` 生成带 UTF-8 BOM 的 CSV，表头 `题号,选项,人数,占比,正确率`。
- `classflow-cloud.js:fetchQuestions()` 的 select 增加 `answer_index`，使正确率可复算。

### A2 云端互动可靠性

- `dedupeMessages(rows, seen)` 按消息 id 去重，弹幕与题目分别维护 `seenDm` / `seenQ`。
- `poll(task, ms, onError)` 增加 `running` 标志防任务叠加；连续失败 3 次自动 `clearInterval` 并回调上层降级。
- `degradeLive()` 更新状态栏文案并停止空转；页面重新可见时通过 `visibilitychange` 补拉一次，仍经过同一套去重。

### A3 教师身份改进（加分项，已实现）

- `classflow-cloud.js` 删除明文教师码常量，改为保存 `teacherCodeHash`（SHA-256）与 `teacherSalt`。
- `checkTeacherCode()` 使用 Web Crypto 计算摘要后比对；`enterLive()` 改为 Promise 流程，校验失败不进入教师端。
- UI 明示“源码只保存摘要、不是服务端安全鉴权”；源码与文档中均无明文教师码或 PAT。

### 加分：过程化课堂数据入仓

- `data-export.js` 将名单/弹幕/题目/答卷转为文本；学号经 `maskSid()` 脱敏。
- 样本落库于 `data/classroom/ISAD/2026-12-18/`，含 `roster.json`、`danmaku.csv`、`questions.json`、`answers.csv`、`MANIFEST.json`。

## 3. 验证证据

### 3.1 语法检查

命令：

```bash
cd 05-实施成果
node --check classflow.js
node --check classflow-cloud.js
node --check data-export.js
```

结果：三条命令均无输出、退出码 0。

### 3.2 自动化测试

命令：

```bash
node tests/classflow-week15.test.js
```

实际输出：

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

### 3.3 样本入仓文件

- `../data/classroom/ISAD/2026-12-18/roster.json`：4 条脱敏名单，专业空值已填“未填写”。
- `../data/classroom/ISAD/2026-12-18/answers.csv`：4 份答卷；配合 `questions.json` 中 `answer_index=0` 可复算正确率 50%。
- `../data/classroom/ISAD/2026-12-18/MANIFEST.json`：声明路径、字段、提交频率、冲突处理与隐私边界。

> 现场演示时将补充浏览器截图（导入预览校验提示、答题统计与导出按钮、同步状态栏），与上述运行输出一并作为验收证据。

## 4. 运行与兼容性说明

1. 将本目录三个 JS 文件放到教师 v1.0 静态站原 `classflow.js` / `classflow-cloud.js` 所在目录，`data-export.js` 按需被页面或脚本引入；原 `app.js`、教材页面不变。
2. 依赖路径沿用 `../vendor/xlsx.full.min.js` 与 `../vendor/workbuddy-cloud-sdk.global.js`，与 v1.0 一致。
3. 教师码仍为演示边界说明，未在源码/文档复述明文； PAT 不在任何文件中保存。
4. v1.0 五类功能（名单导入、考勤标记、上传、弹幕、练习入口）的入口与函数签名保持不变，Week 16 将做回归检查。
