const $ = id => document.getElementById(id);
const words = {
  zh:{brand:"校園拾物站",back:"← 工作台",title:"紀錄表",subtitle:"查看物品、認領與拾獲通報紀錄。",
    notice:"展示用紀錄表不包含申請人姓名或聯絡方式。",tableTitle:"紀錄清單",download:"下載 CSV",
    columns:["紀錄類型","紀錄編號","物品編號","分類","狀態","日期"],error:"無法載入紀錄。",empty:"目前沒有紀錄。"},
  en:{brand:"Campus Found",back:"← Workspace",title:"Records",subtitle:"Review item, claim and found-report records.",
    notice:"This demo table excludes applicant names and contact details.",tableTitle:"Record list",download:"Download CSV",
    columns:["Record type","Record ID","Item ID","Category","Status","Date"],error:"Could not load records.",empty:"No records yet."}
};
let language="zh", records=[];
try { language=localStorage.getItem("campus-language")==="en"?"en":"zh"; } catch {}
function render() {
  const w=words[language];
  $("retentionLink").textContent=language==="en"?"Record cleanup":"紀錄清理";
  document.documentElement.lang=language==="en"?"en":"zh-Hant";
  for (const key of ["brand","back","title","subtitle","notice","tableTitle","download"]) $(key).textContent=w[key];
  const tr=document.createElement("tr");
  for (const label of w.columns) { const th=document.createElement("th"); th.textContent=label; tr.append(th); }
  $("head").replaceChildren(tr);
  $("body").replaceChildren();
  for (const row of records) {
    const tr=document.createElement("tr");
    for (const key of ["record_type","record_id","item_id","category","status","date"]) {
      const td=document.createElement("td"); td.textContent=row[key]; tr.append(td);
    }
    $("body").append(tr);
  }
}
$("language").addEventListener("click",()=>{
  language=language==="en"?"zh":"en";
  try { localStorage.setItem("campus-language",language); } catch {}
  render();
});
render();
fetch("/api/demo/records.json").then(r=>{if(!r.ok) throw new Error(); return r.json();})
  .then(data=>{records=data; render(); if(!records.length) $("result").textContent=words[language].empty;})
  .catch(()=>{$("result").textContent=words[language].error;});
