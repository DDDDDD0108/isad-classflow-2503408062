# CHANGELOG

## [Week 15] - 2026-12-18

### Added

- `04-详细设计.md`：ER 图、`cf_classroom` DDL、课堂数据入仓字段规范、两张时序图、线框与状态图、安全/公平性设计。
- `05-实施成果/data-export.js`：名单脱敏 JSON、弹幕/答卷 CSV、题目 JSON、清单生成模块。
- `05-实施成果/tests/classflow-week15.test.js`：7 条 Node 自动化测试。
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
PASS  TC-13 教师码无明文且仅存 SHA-256 摘要
PASS  TC-07 poll 连续 3 次失败自动停止并回调降级

ALL PASS: 7 cases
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
