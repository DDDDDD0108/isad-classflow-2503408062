/* ===========================================================
   ClassFlow Data Export · 过程化课堂数据入仓模块（Week 15 新增）
   职责：把名单 / 弹幕 / 题目 / 答卷转换为可阅读、可版本化的文本。
   约束：不接触凭据、不写线上生产数据、不输出明文学号。
   用法：浏览器中挂到 window.ClassFlowDataExport；Node 中可 require 做测试。
   =========================================================== */
(function(root, factory){
  var api = factory();
  if(typeof module === "object" && module.exports) module.exports = api;
  if(root) root.ClassFlowDataExport = api;
})(typeof window !== "undefined" ? window : null, function(){
  "use strict";

  function trim(v){ return String(v == null ? "" : v).trim(); }

  /* 学号脱敏：2503408062 -> 2503****062 */
  function maskSid(sid){
    var s = trim(sid);
    if(!s) return "";
    return s.length <= 4 ? s : s.slice(0, 4) + "****" + s.slice(-3);
  }

  function csvCell(v){
    var s = String(v == null ? "" : v);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCsv(matrix){
    return "\ufeff" + matrix.map(function(row){ return row.map(csvCell).join(","); }).join("\r\n") + "\r\n";
  }

  /* roster.json：只保留脱敏学号，原始学号不进入仓库 */
  function rosterToJson(roster, room, updatedAt){
    var students = ((roster && roster.学生) || []).map(function(s, i){
      return {
        序号: Number(s.序号) || i + 1,
        学号脱敏: maskSid(s.学号),
        姓名: trim(s.姓名) || "（未填）",
        专业: trim(s.专业) || "未填写",
        状态: trim(s.状态) || "正常",
        备注: trim(s.备注)
      };
    });
    return JSON.stringify({
      课程: "信息系统分析与设计",
      课堂号: trim(room) || "ISAD",
      更新时间: updatedAt || new Date().toISOString(),
      脱敏规则: "保留前4位与后3位，中间以****替代",
      学生: students
    }, null, 2);
  }

  /* questions.json：仅存题目元数据与答案索引，不含学生身份 */
  function questionsToJson(rows){
    var list = (rows || []).map(function(q){
      var opts = q.options;
      if(typeof opts === "string"){
        try { opts = JSON.parse(opts); } catch(e){ opts = []; }
      }
      return {
        id: Number(q.id) || 0,
        stem: trim(q.stem),
        options: Array.isArray(opts) ? opts : [],
        answer_index: q.answer_index === undefined ? -1 : Number(q.answer_index),
        published: q.published !== false,
        created_at: q.created_at || ""
      };
    });
    return JSON.stringify(list, null, 2);
  }

  /* danmaku.csv：昵称可含中文，统一 UTF-8 BOM */
  function danmakuToCsv(rows){
    var matrix = [["id", "room", "nickname", "content", "visible", "created_at"]];
    (rows || []).forEach(function(r){
      matrix.push([r.id, r.room, trim(r.nickname), trim(r.content), r.visible !== false, r.created_at || ""]);
    });
    return toCsv(matrix);
  }

  /* answers.csv：答卷按题号归档，display_name 为课堂昵称，不包含学号 */
  function answersToCsv(rows){
    var matrix = [["id", "question_id", "room", "display_name", "choice", "created_at"]];
    (rows || []).forEach(function(r){
      matrix.push([r.id, r.question_id, r.room, trim(r.display_name), Number(r.choice), r.created_at || ""]);
    });
    return toCsv(matrix);
  }

  function manifest(room, date, counts){
    return JSON.stringify({
      课堂号: trim(room) || "ISAD",
      日期: date || new Date().toISOString().slice(0, 10),
      文件: [
        {路径: "roster.json", 说明: "名单与考勤状态（学号脱敏）", 行数: counts && counts.roster || 0},
        {路径: "danmaku.csv", 说明: "弹幕与可见状态", 行数: counts && counts.danmaku || 0},
        {路径: "questions.json", 说明: "题目元数据与正确答案索引", 行数: counts && counts.questions || 0},
        {路径: "answers.csv", 说明: "答卷记录（课堂昵称，无学号）", 行数: counts && counts.answers || 0}
      ],
      提交频率: "每堂课后一次，课堂结束 1 分钟内完成导出说明",
      冲突处理: "同名文件追加日期时间戳后缀，保留两个版本由教师手工合并",
      隐私边界: "不上传 PAT / 云端密钥；真实名单不输入公共 AI；仓库内只保留脱敏学号"
    }, null, 2);
  }

  return {
    maskSid: maskSid,
    toCsv: toCsv,
    rosterToJson: rosterToJson,
    questionsToJson: questionsToJson,
    danmakuToCsv: danmakuToCsv,
    answersToCsv: answersToCsv,
    manifest: manifest
  };
});
