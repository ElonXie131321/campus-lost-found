const $ = id => document.getElementById(id);
const words = {
  zh: {
    brand:"校園拾物站", home:"← 返回首頁", manageItems:"物品管理", manageReports:"拾獲通報", recordsLink:"紀錄表", pageTitle:"認領管理工作台",
    subtitle:"集中查看申請、審核認領並追蹤處理進度。",
    demoNote:"僅供本機課堂展示。此頁尚無管理員登入功能，請勿部署或輸入真實個資。",
    overviewTitle:"申請總覽", queueTitle:"認領申請", refresh:"重新整理 ↻",
    filterLabel:"狀態篩選", searchLabel:"搜尋申請", placeholder:"編號、物品或申請人",
    All:"全部", Pending:"待審核", Approved:"已核准", Rejected:"已拒絕", Completed:"已完成",
    applicant:"申請人", reason:"補充說明", date:"申請時間", approve:"核准", reject:"拒絕",
    complete:"確認已交還並下架", empty:"沒有符合條件的申請。", updated:"狀態已更新。",
    activeTab:"處理清單", archiveTab:"封存紀錄", archive:"移至封存", restore:"移回處理清單",
    archived:"已移至封存。", restored:"已移回處理清單。", archiveEmpty:"目前沒有符合條件的封存紀錄。",
    lost_when:"遺失時間", lost_where:"遺失地點", distinctive:"非公開辨識特徵",
    reviewNote:"請比對物品及申請人提供的非公開特徵。若仍有疑問，請先安排現場確認。",
    error:"無法載入或更新申請，請重新整理後再試。"
  },
  en: {
    brand:"Campus Found", home:"← Home", manageItems:"Manage items", manageReports:"Found reports", recordsLink:"Records", pageTitle:"Claim workspace",
    subtitle:"Review claims and follow their progress in one place.",
    demoNote:"Local classroom demo only. Staff login is not implemented. Do not deploy or enter real personal data.",
    overviewTitle:"Claim overview", queueTitle:"Review queue", refresh:"Refresh ↻",
    filterLabel:"Status", searchLabel:"Search claims", placeholder:"Number, item or applicant",
    All:"All", Pending:"Pending", Approved:"Approved", Rejected:"Rejected", Completed:"Completed",
    applicant:"Applicant", reason:"Additional notes", date:"Submitted", approve:"Approve", reject:"Reject",
    complete:"Confirm handover and unpublish", empty:"No matching claims.", updated:"Status updated.",
    activeTab:"Active queue", archiveTab:"Archive", archive:"Move to archive", restore:"Restore to queue",
    archived:"Moved to archive.", restored:"Restored to queue.", archiveEmpty:"No matching archived claims.",
    lost_when:"Lost when", lost_where:"Lost where", distinctive:"Private identifying detail",
    reviewNote:"Compare the details with the item. If uncertain, arrange in-person verification first.",
    error:"Unable to load or update claims. Please refresh and try again."
  }
};
const statuses = ["All", "Pending", "Approved", "Rejected", "Completed"];
let language = "zh";
try { language = localStorage.getItem("campus-language") === "en" ? "en" : "zh"; } catch {}
let claims = [];
let selected = "All";
let archivedView = false;
let feedbackKey = "";
const t = key => words[language][key] || key;
function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}
function translate() {
  $("overviewNote").textContent = language === "en" ? "Totals include active and archived claims. Select a status to open its queue." : "統計包含處理清單與封存紀錄。選擇狀態可開啟對應清單。";
  document.documentElement.lang = language === "en" ? "en" : "zh-Hant";
  document.title = t("pageTitle") + " · " + t("brand");
  for (const key of ["brand","home","manageItems","manageReports","recordsLink","pageTitle","subtitle","demoNote","overviewTitle","queueTitle","refresh","filterLabel","searchLabel","activeTab","archiveTab"]) {
    $(key).textContent = t(key);
  }
  $("query").placeholder = t("placeholder");
  $("filter").replaceChildren(...statuses.map(status => new Option(t(status), status)));
  $("filter").value = selected;
  render();
}
function selectStatus(status) {
  selected = status;
  $("filter").value = status;
  render();
}
function render() {
  $("feedback").textContent = feedbackKey ? t(feedbackKey) : "";
  $("summary").replaceChildren();
  const activeClaims = claims.filter(c => !c.archived);
  $("activeTab").textContent = t("activeTab") + " (" + activeClaims.length + ")";
  $("archiveTab").textContent = t("archiveTab") + " (" + (claims.length - activeClaims.length) + ")";
  $("activeTab").setAttribute("aria-pressed", String(archivedView === false));
  $("archiveTab").setAttribute("aria-pressed", String(archivedView === true));
  for (const status of statuses) {
    const count = status === "All" ? claims.length : claims.filter(c => c.status === status).length;
    const stat = element("button", "", "stat");
    stat.type = "button";
    stat.setAttribute("aria-pressed", String(selected === status));
    stat.append(element("span", t(status)), element("strong", String(count)));
    stat.addEventListener("click", () => {
      if (status === "Pending" || status === "Approved") archivedView = false;
      if (status === "Completed" || status === "Rejected") archivedView = true;
      selectStatus(status);
    });
    $("summary").append(stat);
  }
  const query = $("query").value.trim().toLowerCase();
  const visible = claims.filter(c => Boolean(c.archived) === archivedView && (selected === "All" || c.status === selected) &&
    (!query || [c.claim_number,c.name_zh,c.name_en,c.applicant_name].join(" ").toLowerCase().includes(query)));
  $("claims").replaceChildren();
  if (!visible.length) $("claims").append(element("p", t(archivedView ? "archiveEmpty" : "empty"), "empty"));
  for (const claim of visible) {
    const card = element("article", "", "review-card");
    const head = element("div", "", "review-head");
    const title = element("h3", language === "en" ? claim.name_en : claim.name_zh);
    const badge = element("span", t(claim.status), "tag");
    badge.dataset.status = claim.status;
    head.append(title, badge);
    card.append(head, element("p", claim.claim_number, "review-id"),
      element("p", t("applicant") + " · " + claim.applicant_name),
      element("p", t("date") + " · " + new Date(claim.created_at).toLocaleString(language === "en" ? "en" : "zh-TW"), "meta"));
    if (claim.reason) card.append(element("p", t("reason") + " · " + claim.reason, "reason"));
    if (claim.needs_in_person) card.append(element("p", language === "en"
      ? "In-person verification needed before handover."
      : "交還前請進行現場認領確認。", "demo-note"));
    for (const key of ["lost_when", "lost_where", "distinctive"]) {
      if (claim[key]) card.append(element("p", t(key) + " · " + claim[key], "meta"));
    }
    if (claim.status === "Pending") card.append(element("p", t("reviewNote"), "form-note"));
    const actions = claim.archived ? [] : claim.status === "Pending" ? ["Approved","Rejected"] :
                    claim.status === "Approved" ? ["Completed"] : [];
    const row = element("div", "", "review-actions");
    if (["Approved","Rejected"].includes(claim.status)) {
      const reopen = element("button", language === "en" ? "Reopen for review" : "重新審核", "secondary");
      reopen.type = "button";
      reopen.addEventListener("click", async () => {
        if (!confirm(language === "en" ? "Return this claim to Pending?" : "將此申請移回待審核？")) return;
        reopen.disabled = true;
        try {
          const response = await fetch("/api/demo/reopen", {
            method:"POST", headers:{"Content-Type":"application/json"},
            body:JSON.stringify({claim_number:claim.claim_number})
          });
          if (!response.ok) throw new Error();
          feedbackKey = "updated"; await refreshClaims();
        } catch { feedbackKey = "error"; $("feedback").textContent = t(feedbackKey); reopen.disabled = false; }
      });
      row.append(reopen);
    }
    for (const status of actions) {
      const key = {Approved:"approve",Rejected:"reject",Completed:"complete"}[status];
      const button = element("button", t(key), status === "Rejected" ? "secondary" : "primary");
      button.type = "button";
      button.addEventListener("click", async () => {
        button.disabled = true;
        try {
          const response = await fetch("/api/demo/review", {
            method:"POST", headers:{"Content-Type":"application/json"},
            body:JSON.stringify({claim_number:claim.claim_number,status})
          });
          if (!response.ok) throw new Error();
          feedbackKey = "updated";
          await refreshClaims();
        } catch {
          feedbackKey = "error";
          $("feedback").textContent = t(feedbackKey);
          button.disabled = false;
        }
      });
      row.append(button);
    }
    if (!claim.archived && ["Completed","Rejected"].includes(claim.status)) {
      const button = element("button", t("archive"), "secondary");
      button.type = "button";
      button.addEventListener("click", async () => {
        button.disabled = true;
        try {
          const response = await fetch("/api/demo/archive", {
            method:"POST", headers:{"Content-Type":"application/json"},
            body:JSON.stringify({claim_number:claim.claim_number, archived:true})
          });
          if (!response.ok) throw new Error();
          feedbackKey = "archived";
          await refreshClaims();
        } catch {
          feedbackKey = "error";
          $("feedback").textContent = t(feedbackKey);
          button.disabled = false;
        }
      });
      row.append(button);
    }
    if (row.childElementCount) card.append(row);
    $("claims").append(card);
  }
}
async function refreshClaims() {
  try {
    const response = await fetch("/api/demo/claims");
    if (!response.ok) throw new Error();
    claims = await response.json();
    render();
  } catch {
    feedbackKey = "error";
    $("feedback").textContent = t(feedbackKey);
  }
}
$("language").addEventListener("click", () => {
  language = language === "zh" ? "en" : "zh";
  try { localStorage.setItem("campus-language", language); } catch {}
  translate();
});
$("filter").addEventListener("change", event => selectStatus(event.target.value));
$("activeTab").addEventListener("click", () => { archivedView = false; feedbackKey = ""; selectStatus("All"); });
$("archiveTab").addEventListener("click", () => { archivedView = true; feedbackKey = ""; selectStatus("All"); });
$("query").addEventListener("input", render);
$("refresh").addEventListener("click", () => { feedbackKey = ""; refreshClaims(); });
translate();
refreshClaims();
