/* ===========================================================
   ClassFlow 教材随堂测组件（方向 4：数字教材内嵌）
   加载方式：章节页在 classflow.js 之后加一行
     <script src="../textbook-quiz.js"></script>
   组件扫描正文的 .cf-quiz-slot[data-cf-quiz]，就地渲染随堂测。
   设计约束：
     - 与现有 app.js / classflow.js 共存：不覆盖 window.ClassFlow，
       独立挂载 window.CFQuiz；DOM id 统一 cfq 前缀，避免与 cf* 冲突。
     - 统计口径与交付源码 showStats()/exportStatsCsv() 一致（占比/正确率/空状态）。
     - 作答按 id 去重（A2 口径），落库文本走 data-export.js 的脱敏口径。
     - 纯本地：不联网、不写云端生产数据、不需要 PAT / sharecode。
   =========================================================== */
(function(){
  "use strict";

  /* 题库：与第 8 章正文对应（读到哪、练到哪） */
  var BANK = {
    s81: {
      title: "随堂测 8.1 · 智能体 vs 低代码应用",
      stem: "当用户要的不只是聊天，而是带界面、能填表、出报告的系统时，应优先选择哪种形态？",
      options: ["对话型智能体", "低代码应用", "纯提示词脚本", "静态文档"],
      answer: 1,
      hint: "对照正文 8.1：低代码是“产品形态”，智能体是“对话伙伴”。"
    },
    s82: {
      title: "随堂测 8.2 · AI 编程模式",
      stem: "“描述即开发”强调的核心能力是：",
      options: ["手写汇编", "用自然语言描述需求并迭代生成", "只做单元测试", "关闭版本管理"],
      answer: 1,
      hint: "对照正文 8.2：AI 编程以自然语言描述驱动，仍需复核与版本纪律。"
    },
    s85: {
      title: "随堂测 8.5 · AI 编程工程纪律",
      stem: "把 AI 编程产出纳入项目交付时，下列哪项不是必要的工程纪律？",
      options: ["保留提示词版本", "维护复核清单", "锁定依赖版本", "删除所有测试记录"],
      answer: 3,
      hint: "对照正文 8.5：提示词版本、复核清单、测试报告与依赖锁定都要保留。"
    },
    c11: {
      title: "随堂测 1.1 · 认识智能体",
      stem: "按正文定义，智能体与传统信息系统的根本区别在于：",
      options: ["都能读取数据库", "具备主动性，能自主拆解目标并修正路径", "只能按固定流程运行", "不依赖任何模型"],
      answer: 1,
      hint: "对照正文 1.1：智能体以 LLM 为认知核心，关键区别是“主动性”。"
    },
    c12: {
      title: "随堂测 1.2 · 智能体四大核心能力",
      stem: "智能体“调用插件、写文件、发消息、返回结果”对应四大能力中的哪一项？",
      options: ["感知 Perceive", "认知与推理 Reason", "行动 Act", "记忆 Remember"],
      answer: 2,
      hint: "对照正文 1.2：行动（Act）负责调用工具并输出执行结果。"
    },
    c21: {
      title: "随堂测 2.1 · 系统生命周期",
      stem: "信息系统生命周期通常分为五段，规划阶段的主要产出是：",
      options: ["立项书", "需求规格说明书", "测试用例", "运维手册"],
      answer: 0,
      hint: "对照正文 2.1：规划回答“为什么建、为谁服务”，产出立项书。"
    },
    c23: {
      title: "随堂测 2.3 · 可行性四维度",
      stem: "评估“数据合规、版权授权、隐私保护是否过关”属于哪个可行性维度？",
      options: ["技术可行性", "经济可行性", "操作可行性", "法律可行性"],
      answer: 3,
      hint: "对照正文 2.3：法律可行性关注合规、版权与隐私。"
    },
    c31: {
      title: "随堂测 3.1 · 需求获取方法",
      stem: "以 AI 提示词引导需求收敛，把“一句话需求”变成需求文档，属于哪种获取方法？",
      options: ["访谈与问卷", "观察与文档", "原型与卡片", "对话式探索"],
      answer: 3,
      hint: "对照正文 3.1：对话式探索用提示词引导需求收敛。"
    },
    c32: {
      title: "随堂测 3.2 · 功能 vs 非功能需求",
      stem: "“检索准确率、知识库引用可追溯、隐私合规”在正文里被归为：",
      options: ["功能需求", "非功能需求", "用例的主成功场景", "数据建模产出"],
      answer: 1,
      hint: "对照正文 3.2：非功能需求回答“做得有多好”，含准确性与合规。"
    },
    c41: {
      title: "随堂测 4.1 · 总体设计原则",
      stem: "“把查政策/答疑问/约咨询拆成三个子智能体，由一个调度智能体路由”体现的原则是：",
      options: ["高内聚低耦合", "集中单体", "强耦合", "无模块划分"],
      answer: 0,
      hint: "对照正文 4.1：单一职责、改动局部化即高内聚低耦合。"
    },
    c42: {
      title: "随堂测 4.2 · 智能体架构组成",
      stem: "用于“记昵称/进度”的记忆区工具通常是：",
      options: ["变量", "数据库", "知识库", "插件"],
      answer: 0,
      hint: "对照正文 4.2：变量记键值对（昵称/进度），数据库存结构化业务数据。"
    },
    c52: {
      title: "随堂测 5.2 · 提示词优化闭环",
      stem: "提示词优化的正确闭环顺序是：",
      options: ["编写→测试→分析→优化", "编写→发布→下线", "测试→编写→优化→分析", "分析→编写→测试→发布"],
      answer: 0,
      hint: "对照正文 5.2：四步迭代为编写、测试、分析、优化，持续打磨。"
    },
    c53: {
      title: "随堂测 5.3 · 知识库与 RAG",
      stem: "RAG 强调先“查证”再“言”，其三字含义是：",
      options: ["检索 + 增强 + 生成", "规则 + 推理 + 生成", "记忆 + 规划 + 行动", "编码 + 解码 + 输出"],
      answer: 0,
      hint: "对照正文 5.3：RAG = Retrieval（检索）+ Augmented（增强）+ Generation（生成）。"
    },
    c61: {
      title: "随堂测 6.1 · 记忆三大工具",
      stem: "要“从对话自动提取并沉淀用户画像、跨轮调用”，应使用：",
      options: ["变量", "数据库", "记忆库", "知识库"],
      answer: 2,
      hint: "对照正文 6.1：记忆库自动沉淀用户画像，支持跨轮调用。"
    },
    c65: {
      title: "随堂测 6.5 · 记忆 vs 知识",
      stem: "“领域事实、共享知识”按正文判据应放入：",
      options: ["记忆库", "知识库", "变量", "对话历史"],
      answer: 1,
      hint: "对照正文 6.5：开发者预置、共享的领域事实属知识库；用户偏好属记忆。"
    },
    c72: {
      title: "随堂测 7.2 · 工作流嵌套",
      stem: "关于子工作流被主工作流嵌套调用，正文的关键约束是：",
      options: ["子流可随时未发布就被调用", "只有已发布的工作流才能被嵌套调用", "嵌套层数无限制", "子流不能有代码节点"],
      answer: 1,
      hint: "对照正文 7.2：只有已发布的工作流才能被主工作流嵌套调用。"
    },
    c74: {
      title: "随堂测 7.4 · 多 Agent vs 工作流",
      stem: "“流程明确、结果可预测、可视化易调试”更适合：",
      options: ["多 Agent", "工作流", "纯对话智能体", "无编排脚本"],
      answer: 1,
      hint: "对照正文 7.4：工作流执行预设流水线，可控、清晰、易调试。"
    },
    c911: {
      title: "随堂测 9.1.1 · 发布渠道决策",
      stem: "“课程作业、内部试用，零部署扫码即用”正文建议的渠道是：",
      options: ["平台内发布", "Web 应用", "小程序", "API 接口"],
      answer: 0,
      hint: "对照正文 9.1.1：平台内发布适合课程作业/内部试用，扫码即用。"
    },
    c912: {
      title: "随堂测 9.1.2 · 上线检查清单",
      stem: "上线检查清单规定：任一项判定为“否”时应：",
      options: ["照常发布", "暂缓发布", "只记录不处理", "由用户自行决定"],
      answer: 1,
      hint: "对照正文 9.1.2：任一项“否”即暂缓发布，且每行要留可核验证据。"
    }
  };

  var STATUS = ["正常","请假","缺勤","迟到","早退","其他"];
  var LS_KEY = "cfq_answers_v1";

  function trim(v){ return String(v==null?"":v).trim(); }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function byId(id){ return document.getElementById(id); }

  /* 与 A2 一致的去重：按 id */
  function dedupe(rows, seen){
    if(!Array.isArray(rows)) return [];
    var out=[];
    rows.forEach(function(r){ var id=Number(r&&r.id); if(!id||seen[id]) return; seen[id]=true; out.push(r); });
    return out;
  }
  /* 与 A4 一致的统计口径：人数/占比/正确率/空状态 */
  function computeStats(rows, answer){
    var counts=[0,0,0,0];
    rows.forEach(function(r){ if(r.choice>=0 && r.choice<4) counts[r.choice]++; });
    var total=rows.length;
    return {counts:counts,total:total,rate:(total? Math.round(counts[answer]*100/total):null)};
  }
  function exportStatsCsv(qid, s){
    var rateText = (s.rate===null||typeof s.rate==="undefined")?"不可计算":(s.rate+"%");
    var matrix=[["题号","选项","人数","占比","正确率"]];
    ["A","B","C","D"].forEach(function(k,i){
      var pct = s.total? Math.round((s.counts[i]||0)*100/s.total)+"%":"—";
      matrix.push([qid,k,s.counts[i]||0,pct,rateText]);
    });
    return "\ufeff"+matrix.map(function(r){return r.join(",");}).join("\r\n");
  }

  function loadAnswers(){
    try{ var a=JSON.parse(localStorage.getItem(LS_KEY)||"[]"); return Array.isArray(a)?a:[]; }catch(e){ return []; }
  }
  function saveAnswer(qid, choice, nick){
    var all=loadAnswers();
    var id=(all.reduce(function(m,r){return Math.max(m,Number(r.id)||0);},0))+1;
    all.push({id:id,question_id:qid,display_name:trim(nick)||"同学"+id,choice:choice,ts:new Date().toISOString()});
    try{ localStorage.setItem(LS_KEY,JSON.stringify(all)); }catch(e){}
    return all;
  }
  function answersFor(qid){
    return dedupe(loadAnswers().filter(function(r){return r.question_id===qid;}),{});
  }

  function ensureStyle(){
    if(byId("cfqStyle")) return;
    var s=document.createElement("style");
    s.id="cfqStyle";
    s.textContent=
      ".cfq-card{margin:18px 0;padding:16px 18px;background:#f7fbfc;border:1px solid #cfe3e6;border-left:4px solid #1497A8;border-radius:8px}"+
      ".cfq-tag{display:inline-block;font-size:12px;letter-spacing:1px;font-weight:700;background:#eaf4f6;color:#0F6E8C;padding:2px 9px;border-radius:999px}"+
      ".cfq-title{font-size:16px;color:#0F6E8C;margin:8px 0 6px;font-weight:700}"+
      ".cfq-stem{font-size:14px;margin:6px 0 10px}"+
      ".cfq-opts{display:grid;gap:8px;margin:8px 0}"+
      ".cfq-opt{display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 12px;background:#fff;border:1px solid #d5e2e4;border-radius:8px;cursor:pointer;font-size:14px}"+
      ".cfq-opt:hover{border-color:#1497A8;background:#f0fafb}"+
      ".cfq-opt input{min-width:18px;min-height:18px}"+
      ".cfq-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}"+
      ".cfq-nick{min-height:40px;padding:8px 10px;border:1px solid #d5e2e4;border-radius:8px;font-size:13px;max-width:220px}"+
      ".cfq-btn{min-height:40px;padding:8px 16px;border:0;border-radius:8px;background:#0F6E8C;color:#fff;font-size:13px;font-weight:600;cursor:pointer}"+
      ".cfq-btn:hover{background:#0b556c}"+
      ".cfq-btn.ghost{background:#fff;color:#0F6E8C;border:1px solid #0F6E8C}"+
      ".cfq-stat{margin-top:10px;padding:10px 12px;background:#fff;border:1px dashed #9cc9cf;border-radius:8px;font-size:13px}"+
      ".cfq-bar{height:8px;background:#e6f1f2;border-radius:4px;overflow:hidden;margin:3px 0 7px}"+
      ".cfq-bar>i{display:block;height:100%;background:#1497A8}"+
      ".cfq-empty{color:#b26a00;background:#fff7e6;border:1px solid #ffd591;border-radius:6px;padding:8px 10px;font-size:13px}"+
      ".cfq-hint{font-size:12px;color:#646a73;margin-top:8px}";
    document.head.appendChild(s);
  }

  function renderStat(card, q){
    var rows=answersFor(q.id);
    var st=computeStats(rows,q.answer);
    var box=card.querySelector(".cfq-stat");
    if(!st.total){
      box.innerHTML='<div class="cfq-empty">暂无作答，正确率不可计算（不是 0%）。成为第一个作答的同学吧。</div>';
      return;
    }
    var letters=["A","B","C","D"];
    var bars=letters.map(function(k,i){
      var pct=Math.round(st.counts[i]*100/st.total);
      var right = i===q.answer ? " ✓" : "";
      return '<div>'+k+"：" +st.counts[i]+" 人（"+pct+"%）"+right+'</div><div class="cfq-bar"><i style="width:'+pct+'%"></i></div>';
    }).join("");
    box.innerHTML='<b>作答 '+st.total+' 份 · 正确率 '+st.rate+'%</b>'+bars+
      '<div class="cfq-row"><button type="button" class="cfq-btn ghost" data-cfq-act="csv">导出统计 CSV</button>'+
      '<button type="button" class="cfq-btn ghost" data-cfq-act="archive">查看入仓文本</button></div>';
    card._stat=st;
  }

  function renderSlot(slot){
    var qid=slot.getAttribute("data-cf-quiz");
    var q=BANK[qid];
    if(!q){ slot.innerHTML='<div class="cfq-card cfq-empty">未找到题目配置：'+esc(qid)+"</div>"; return; }
    var card=document.createElement("section");
    card.className="cfq-card";
    card.setAttribute("data-cfq-id",qid);
    card.innerHTML=
      '<span class="cfq-tag">随堂测 · 嵌在正文中</span>'+
      '<div class="cfq-title">'+esc(q.title)+"</div>"+
      '<div class="cfq-stem">'+esc(q.stem)+"</div>"+
      '<div class="cfq-opts">'+q.options.map(function(o,i){
        return '<label class="cfq-opt"><input type="radio" name="cfq-'+qid+'" value="'+i+'">'+String.fromCharCode(65+i)+"．"+esc(o)+"</label>";
      }).join("")+"</div>"+
      '<div class="cfq-row"><input type="text" class="cfq-nick" placeholder="课堂昵称（可选）" maxlength="20" aria-label="课堂昵称">'+
      '<button type="button" class="cfq-btn" data-cfq-act="submit">提交作答</button>'+
      '<button type="button" class="cfq-btn ghost" data-cfq-act="refresh">刷新统计</button></div>'+
      '<div class="cfq-stat"></div>'+
      '<div class="cfq-hint">'+esc(q.hint)+"</div>";
    slot.innerHTML="";
    slot.appendChild(card);

    card.addEventListener("click",function(e){
      var act=e.target.getAttribute && e.target.getAttribute("data-cfq-act");
      if(!act) return;
      if(act==="submit"){
        var sel=card.querySelector('input[type=radio]:checked');
        if(!sel){ alert("请先选择一个选项"); return; }
        var choice=Number(sel.value);
        saveAnswer(qid,choice,card.querySelector(".cfq-nick").value);
        renderStat(card,q);
        var ok=choice===q.answer;
        card.querySelector(".cfq-hint").innerHTML='<span style="color:'+(ok?"#0a7d3f":"#c0392b")+';font-weight:700">'+
          (ok?"回答正确":"回答有误")+"</span> · "+esc(q.hint);
      } else if(act==="refresh"){ renderStat(card,q); }
      else if(act==="csv"){
        var csv=exportStatsCsv(qid,card._stat||computeStats(answersFor(qid),q.answer));
        try{
          var blob=new Blob([csv],{type:"text/plain;charset=utf-8"});var url=URL.createObjectURL(blob);
          var a=document.createElement("a");a.href=url;a.download="答题统计-"+qid+".csv";document.body.appendChild(a);a.click();document.body.removeChild(a);
          setTimeout(function(){URL.revokeObjectURL(url);},1500);
        }catch(err){ alert("当前环境不支持下载"); }
      } else if(act==="archive"){
        var rows=answersFor(qid);
        var text=JSON.stringify({题号:qid,题干:q.stem,正确选项:"ABCD"[q.answer],
          作答:rows.map(function(r){return{序号:r.id,昵称:r.display_name,选项:"ABCD"[r.choice]};}),
          统计:computeStats(rows,q.answer),隐私:"仅课堂昵称，无学号；本地演示，未写生产数据"},null,2);
        var w=window.open("","_blank");
        if(w){ w.document.write("<pre>"+esc(text)+"</pre>"); w.document.close(); }
        else alert(text);
      }
    });
    renderStat(card,q);
  }

  function init(){
    ensureStyle();
    var slots=document.querySelectorAll(".cf-quiz-slot[data-cf-quiz]");
    for(var i=0;i<slots.length;i++) renderSlot(slots[i]);
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init);
  else init();

  /* 暴露只读接口供核验；不覆盖 window.ClassFlow */
  window.CFQuiz={
    bank:BANK,
    dedupe:dedupe,
    computeStats:computeStats,
    exportStatsCsv:exportStatsCsv,
    answersFor:answersFor,
    renderCount:function(){ return document.querySelectorAll(".cfq-card").length; }
  };
})();
