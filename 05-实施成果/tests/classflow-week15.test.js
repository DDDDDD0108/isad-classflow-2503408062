/* Week 15 自动化测试：直接运行 node 05-实施成果/tests/classflow-week15.test.js */
"use strict";

var assert = require("assert");
var path = require("path");
var fs = require("fs");

/* ---- 最小 DOM / BOM 桩，只为加载 IIFE，不触发真实 UI ---- */
function noop(){}
function makeEl(){
  return {
    style:{}, hidden:false, className:"", textContent:"", innerHTML:"",
    classList:{add:noop, remove:noop, toggle:noop, contains:function(){ return false; }},
    setAttribute:noop, getAttribute:function(){ return null; },
    appendChild:noop, removeChild:noop, addEventListener:noop,
    querySelector:function(){ return null; }, querySelectorAll:function(){ return []; },
    focus:noop, click:noop, remove:noop, scrollIntoView:noop
  };
}
global.window = global;
global.document = {
  addEventListener:noop, getElementById:function(){ return null; },
  createElement:makeEl, querySelector:function(){ return null; },
  activeElement:null, visibilityState:"visible",
  body:makeEl(), head:makeEl()
};
global.location = {pathname:"/index.html"};
var store = {};
global.localStorage = {
  getItem:function(k){ return store[k] || null; },
  setItem:function(k,v){ store[k] = String(v); },
  removeItem:function(k){ delete store[k]; }
};
global.sessionStorage = global.localStorage;
global.Blob = function(){};
global.URL = {createObjectURL:function(){ return "blob:test"; }, revokeObjectURL:noop};
global.fetch = function(){ return Promise.reject(new Error("offline-test")); };

require(path.join(__dirname, "..", "classflow.js"));
require(path.join(__dirname, "..", "classflow-cloud.js"));
var DataExport = require(path.join(__dirname, "..", "data-export.js"));

var CF = global.ClassFlow;
var Cloud = global.ClassFlowCloud;
var passed = 0;
function ok(name, fn){
  fn();
  passed++;
  console.log("PASS  " + name);
}
function okAsync(name, fn){
  return fn().then(function(){ passed++; console.log("PASS  " + name); });
}

/* TC-01/02/03/04/05：名单校验 */
ok("TC-01 重复学号给出行号并跳过", function(){
  var parsed = {
    hasHeader:true,
    header:["序号", "学号", "姓名", "专业"],
    rows:[
      ["1", "2503408001", "示例甲", "信息资源管理"],
      ["2", "2503408001", "示例乙", "图书馆学"],
      ["3", "abc", "示例丙", "档案学"],
      ["4", "2503408004", "示例丁", ""],
      ["5", "", "", ""]
    ]
  };
  var r = CF.validateRoster(parsed, {序号:0, 学号:1, 姓名:2, 专业:3}, []);
  assert.strictEqual(r.summary.success, 2);
  assert.strictEqual(r.summary.skipped, 3);
  var dup = r.issues.filter(function(i){ return i.type === "duplicate_sid"; })[0];
  assert.strictEqual(dup.rowNo, 3);
  var bad = r.issues.filter(function(i){ return i.type === "invalid_sid"; })[0];
  assert.strictEqual(bad.rowNo, 4);
});

ok("TC-04 专业为空填未填写并标记", function(){
  var parsed = {hasHeader:false, header:["c0","c1","c2","c3"], rows:[["1","2503408009","示例戊",""]]};
  var r = CF.validateRoster(parsed, {序号:0, 学号:1, 姓名:2, 专业:3}, []);
  assert.strictEqual(r.validRows[0].专业, "未填写");
  assert.strictEqual(r.issues[0].type, "empty_major");
});

ok("TC-06 消息按 id 去重", function(){
  var seen = {};
  var out = CF.dedupeMessages([{id:1},{id:1},{id:2},{id:3},{id:2}], seen);
  assert.strictEqual(out.length, 3);
  assert.strictEqual(Object.keys(seen).length, 3);
});

ok("TC-09 答题统计 CSV 含占比与正确率", function(){
  var r = CF.exportStatsCsv(7, {counts:[2,1,1,0], total:4, answerIndex:0, rate:50});
  assert.strictEqual(r.filename, "答题统计-7.csv");
  assert.ok(r.content.indexOf("\ufeff") === 0);
  assert.ok(r.content.indexOf("正确率") > -1);
  assert.ok(r.content.indexOf("50%") > -1);
});

ok("TC-12 入仓学号脱敏且不含明文", function(){
  assert.strictEqual(CF.maskSid("2503408062"), "2503****062");
  var text = DataExport.rosterToJson({学生:[{序号:1, 学号:"2503408062", 姓名:"示例甲", 专业:"档案学", 状态:"正常", 备注:""}]}, "ISAD", "2026-12-18T19:10:00+08:00");
  assert.ok(text.indexOf("2503408062") === -1);
  assert.ok(text.indexOf("2503****062") > -1);
});

ok("TC-02 非法学号给出行号并跳过", function(){
  var parsed = {hasHeader:true, header:["学号","姓名"], rows:[["abc123","示例甲"]]};
  var r = CF.validateRoster(parsed, {学号:0, 姓名:1}, []);
  assert.strictEqual(r.summary.success, 0);
  assert.strictEqual(r.issues[0].rowNo, 2);
  assert.strictEqual(r.issues[0].type, "invalid_sid");
});

ok("TC-03 空行跳过并计入汇总", function(){
  var parsed = {hasHeader:true, header:["学号","姓名"], rows:[["",""]]};
  var r = CF.validateRoster(parsed, {学号:0, 姓名:1}, []);
  assert.strictEqual(r.summary.success, 0);
  assert.strictEqual(r.summary.skipped, 1);
  assert.strictEqual(r.issues[0].type, "empty_row");
});

ok("TC-05 追加模式拦截已有学号", function(){
  var parsed = {hasHeader:false, header:["c0","c1"], rows:[["2503408001","示例乙"]]};
  var r = CF.validateRoster(parsed, {学号:0, 姓名:1}, ["2503408001"]);
  assert.strictEqual(r.summary.success, 0);
  assert.strictEqual(r.issues[0].type, "duplicate_sid");
});

ok("TC-08 无作答统计导出空状态", function(){
  var r = CF.exportStatsCsv(9, {counts:[0,0,0,0], total:0, answerIndex:0, rate:null});
  assert.ok(r.content.indexOf("不可计算") > -1);
  assert.ok(r.content.indexOf("—") > -1);
});

ok("TC-11 名单入仓 JSON 不含明文学号", function(){
  var text = DataExport.rosterToJson({学生:[{序号:1, 学号:"2503408062", 姓名:"示例甲", 专业:"档案学", 状态:"正常", 备注:""}]}, "ISAD", "2026-12-18T20:00:00+08:00");
  assert.strictEqual(text.indexOf("2503408062"), -1);
  assert.ok(text.indexOf("学号脱敏") > -1);
});

ok("TC-14 v1.0 名单解析保持兼容", function(){
  var csv = CF.parseText("学号,姓名,专业\n2503408001,示例甲,档案学");
  assert.strictEqual(csv.rows.length, 1);
  assert.strictEqual(csv.hasHeader, true);
  var json = CF.parseText('[{"学号":"2503408002","姓名":"示例乙"}]');
  assert.strictEqual(json.rows.length, 1);
  assert.ok(json.json === true);
});

ok("TC-15 回归：名单 JSON 状态字段保持 v1.0 口径", function(){
  CF.getRoster().学生.push({序号:1, 学号:"2503408001", 姓名:"示例甲", 专业:"档案学", 状态:"正常", 备注:""});
  var text = CF.rosterJson();
  assert.ok(text.indexOf('"状态"') > -1);
  assert.ok(text.indexOf("正常") > -1);
});

ok("TC-13 教师码无明文且仅存 SHA-256 摘要", function(){
  var src = fs.readFileSync(path.join(__dirname, "..", "classflow-cloud.js"), "utf8");
  assert.strictEqual(src.indexOf("isad-teacher-2026"), -1);
  assert.ok(/teacherCodeHash:\s*"[0-9a-f]{64}"/.test(src));
});

okAsync("TC-07 poll 连续 3 次失败自动停止并回调降级", function(){
  return new Promise(function(resolve, reject){
    var called = 0;
    var stop = Cloud.poll(function(){ return Promise.reject(new Error("mock-fail")); }, 5, function(err){
      called++;
      assert.ok(/mock-fail/.test(err.message));
      assert.strictEqual(called, 1);
      stop();
      resolve();
    });
    setTimeout(function(){ if(called === 0) reject(new Error("poll 未在阈值后回调降级")); }, 300);
  });
}).then(function(){
  console.log("\nALL PASS: " + passed + " cases");
}).catch(function(err){
  console.error("FAIL: " + (err && err.stack || err));
  process.exitCode = 1;
});
