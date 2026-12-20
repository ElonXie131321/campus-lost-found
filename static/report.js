const $ = id => document.getElementById(id);
const words = {
  zh:{
    brand:"校園拾物站", title:"通報拾獲物品", intro:"通報將由工作人員審核後決定是否公開。",
    home:"← 首頁", notice:"展示版請使用虛構資料。證件及含個資物品請直接交給校方服務窗口。",
    nameZh:"物品名稱（可使用中文或英文）", categoryLabel:"分類",
    locationZh:"拾獲地點（請填一般區域）",
    categoryHint:"衣物包含外套，帽子包含棒球帽與毛帽，髮飾包含髮圈與髮帶。",
    idInstructions:"證件請直接交給校方服務窗口辦理，勿填寫或上傳證件資料。聯絡方式為 02-XXXX-XXXX 或 campus-help@example.com（展示用）。",
    dateLabel:"拾獲日期", contactLabel:"聯絡方式（僅供工作人員聯繫）",
    confirmLabel:"此物品不含身分文件或個人資料。", submit:"送出通報",
    sent:"通報已送出，編號", error:"無法完成，請確認資料後再試。", queueTitle:"拾獲通報審核",
    queueIntro:"確認物品已交付服務窗口後，再核准公開。", queueHome:"← 工作台",
    queueNotice:"僅供本機展示。請使用虛構資料。", empty:"目前沒有通報。", approve:"確認收件並公開",
    reject:"拒絕", updated:"通報狀態已更新。", Pending:"待審核", Approved:"已核准", Rejected:"已拒絕"
  },
  en:{
    brand:"Campus Found", title:"Report a found item", intro:"Staff review reports before deciding whether to publish.",
    home:"← Home", notice:"Use fictional details in this demo. Hand IDs and items containing personal information directly to the campus service desk.",
    nameZh:"Item name (Chinese or English)", categoryLabel:"Category",
    locationZh:"Found location (general area)",
    categoryHint:"Clothing includes jackets, headwear includes caps and beanies, and hair accessories include ties and headbands.",
    idInstructions:"Hand IDs directly to the campus service desk. Do not enter or upload document details. Demo contact: 02-XXXX-XXXX or campus-help@example.com.",
    dateLabel:"Date found", contactLabel:"Contact for staff follow-up",
    confirmLabel:"This item contains no identity documents or personal information.", submit:"Submit report",
    sent:"Report submitted. Number", error:"Could not complete the request. Check the details and try again.",
    queueTitle:"Found report review", queueIntro:"Confirm receipt at the service desk before publishing.",
    queueHome:"← Workspace", queueNotice:"Local demo only. Use fictional information.",
    empty:"No reports yet.", approve:"Confirm receipt and publish", reject:"Reject",
    updated:"Report status updated.", Pending:"Pending", Approved:"Approved", Rejected:"Rejected"
  }
};
let categories = [["證件","ID / identity documents"]];
let language = "zh", reports = [], message = "", reportNumber = "";
try { language = localStorage.getItem("campus-language") === "en" ? "en" : "zh"; } catch {}
const t = key => words[language][key] || key;
const queue = Boolean($("reports"));
function translate() {
  $("result").textContent = message ? t(message) + (reportNumber && message === "sent" ? " · " + reportNumber : "") : "";
  document.documentElement.lang = language === "en" ? "en" : "zh-Hant";
  for (const key of ["brand","title","intro","home","notice","nameZh","categoryLabel","categoryHint",
                     "locationZh","dateLabel","contactLabel","confirmLabel","submit","idInstructions"]) {
    if ($(key)) $(key).textContent = t(queue ? ({title:"queueTitle",intro:"queueIntro",home:"queueHome",notice:"queueNotice"}[key] || key) : key);
  }
  if ($("category")) {
    const selected = $("category").value;
    $("category").replaceChildren(...categories.map(([zh,en]) => new Option(language === "en" ? en : zh,zh)));
    if (selected) $("category").value = selected;
    updateCategory();
  }
  if (queue) renderReports();
}
function updateCategory() {
  if (!$("category")) return;
  const isId = $("category").value === "證件";
  $("idInstructions").hidden = !isId;
  $("ordinaryFields").hidden = isId;
  for (const field of $("ordinaryFields").querySelectorAll("input,button")) field.disabled = isId;
}
function node(tag,text,cls="") {
  const n = document.createElement(tag); n.textContent = text; n.className = cls; return n;
}
async function post(path,data) {
  const response = await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  if (!response.ok) throw new Error();
  return response.json();
}
function renderReports() {
  const list = $("reports"); list.replaceChildren();
  $("result").textContent = message ? t(message) : "";
  if (!reports.length) list.append(node("p",t("empty"),"empty"));
  for (const report of reports) {
    const card = node("article","","review-card");
    card.append(node("span",t(report.status),"tag"),
      node("h3",language === "en" ? report.name_en : report.name_zh),
      node("p",report.report_number + " · " + report.found_at,"meta"),
      node("p",language === "en" ? report.location_en : report.location_zh),
      node("p",(language === "en" ? "Contact · " : "聯絡方式 · ") + report.contact,"meta"));
    if (report.status === "Pending") {
      const actions = node("div","","review-actions");
      for (const decision of ["Approved","Rejected"]) {
        const button = node("button",t(decision === "Approved" ? "approve" : "reject"),decision === "Approved" ? "primary" : "secondary");
        button.addEventListener("click",async () => {
          button.disabled = true;
          try {
            await post("/api/demo/report-review",{id:report.id,decision});
            message = "updated"; await loadReports();
          } catch { message = "error"; $("result").textContent = t(message); button.disabled = false; }
        });
        actions.append(button);
      }
      card.append(actions);
    }
    if (["Approved","Rejected"].includes(report.status)) {
      const button = node("button",language === "en" ? "Reopen for review" : "重新審核","secondary");
      button.addEventListener("click",async () => {
        if (!confirm(language === "en"
          ? "Reopen this report? Its listing will be unpublished if no claims exist."
          : "重新審核此通報？若尚無認領申請，公開物品將下架。")) return;
        button.disabled = true;
        try {
          await post("/api/demo/report-review",{id:report.id,decision:"Pending"});
          message = "updated"; await loadReports();
        } catch {
          $("result").textContent = language === "en"
            ? "Could not reopen. A published listing with existing claims cannot be reopened."
            : "無法重新審核。已有認領申請的物品不可重新開啟通報。";
          button.disabled = false;
        }
      });
      card.append(button);
    }
    list.append(card);
  }
}
async function loadReports() {
  try {
    const response = await fetch("/api/demo/found-reports");
    if (!response.ok) throw new Error();
    reports = await response.json(); renderReports();
  } catch { message = "error"; $("result").textContent = t(message); }
}
if ($("reportForm")) {
  $("category").addEventListener("change", updateCategory);
  $("reportForm").addEventListener("submit",async event => {
    event.preventDefault(); $("submit").disabled = true;
    try {
      const form = event.currentTarget;
      const result = await post("/api/found-reports",{...Object.fromEntries(new FormData(form)),sensitive:false});
      message = "sent"; reportNumber = result.report_number;
      $("result").textContent = t(message) + " · " + reportNumber;
      form.reset();
      updateCategory();
    } catch { message = "error"; $("result").textContent = t(message); }
    finally { $("submit").disabled = false; }
  });
}
$("language").addEventListener("click",() => {
  language = language === "en" ? "zh" : "en";
  try { localStorage.setItem("campus-language",language); } catch {}
  translate();
});
fetch("/categories.json").then(response => response.json()).then(rows => {
  categories = [...rows, ["證件","ID / identity documents"]];
  translate();
  if (queue) loadReports();
}).catch(() => { translate(); if (queue) loadReports(); });
