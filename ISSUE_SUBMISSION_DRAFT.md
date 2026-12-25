# GitHub Issue 提交草稿（可直接复制）

> 本文件是草稿，**尚未提交**。核对无误后，把下方正文复制到课程指定仓库的新 Issue 中。

## Issue 标题

```text
[期末上机] 2503408062-邢杜鑫
```

## Issue 正文

```text
学号：2503408062
姓名：邢杜鑫
题目：面向真实课堂的 ClassFlow 系统优化与完善

项目完整仓库地址：
https://github.com/DDDDDD0108/isad-classflow-2503408062

交付物：
- D1 01-规划与可行性.md
- D2 02-需求分析.md
- D3 03-总体设计.md
- D4 04-详细设计.md
- D5 05-实施成果/ 与 CHANGELOG.md
- D6 06-测试报告.md
- D7 07-部署交付.md
- D8 08-AI交互过程证明.md

AI 交互过程证明路径（考试清单 D8 正式文件）：
08-AI交互过程证明.md
（逐条记录见 08-AI交互过程证明/week14-2026-12-11.md；原始对话摘录见 08-AI交互过程证明/raw-session-excerpt.md）

实现摘要：
- 主选题：方向 4「嵌入在线版数字教材」——全 9 章正文核心小节后共嵌 19 题随堂测组件（读到哪、练到哪），与 app.js / classflow.js 的 dock 共存，不覆盖 window.ClassFlow。
- A1 名单导入健壮性：重复/非法学号行号提示、专业缺省、成功/跳过汇总；并导入教师仓库公开发布的 75 人测试数据（A17，A1 校验 0 异常）。
- A4 答题统计增强：选项人数占比、正确率、空状态、CSV 导出。
- A2 云端互动可靠性：按 id 去重、连续失败 3 次降级、页面可见补拉、防定时器叠加。
- A3 加分：教师码改为 SHA-256 摘要校验，源码无明文。
- 加分：过程化课堂数据以 JSON/CSV 文本纳入 data/classroom/，学号脱敏；75 人名单脱敏版共 75 条。

验证情况：
- node --check classflow.js / classflow-cloud.js / data-export.js：全部 exit 0。
- node tests/classflow-week15.test.js：14/14 PASS。
- 随堂测校验：19 个占位符与 BANK 匹配 0 失配，Node DOM 桩 19 卡全渲染；图片引用 839 项缺失 0（1194 张资源）。
- 名单校验：教师公开 xls 解析 75 人，0 异常，本人学号在内；选课名单.json 与脱敏 roster.json 各 75 条，MANIFEST 行数 75。
- 全文检索：无 PAT / 云端密钥 / 明文教师码 / 完整 sharecode；未写线上生产云数据。

sharecode：按课程要求仅口头/私聊传递，不写入本 Issue 与仓库。
```

## 提交前检查清单

- [ ] 已确认仓库主页、D1–D8 与 Issue 正文口径一致。
- [ ] `git status` 干净，所有提交已 push 到 `DDDDDD0108/isad-classflow-2503408062`。
- [ ] Issue 正文包含完整 HTTPS 仓库链接（非截图/压缩包）。
- [ ] Issue 正文包含 D8 证明文件在仓库中的路径。
- [ ] 未在任何位置粘贴 PAT、云端密钥、完整 sharecode。
- [ ] 未对线上云端生产数据执行写入/删除。
