const $ = id => document.getElementById(id);
const words = {
  zh:{brand:"校園拾物站",back:"← 紀錄表",title:"紀錄清理",subtitle:"管理已封存且已完成或已拒絕的認領紀錄。",
    notice:"刪除後無法復原。自動清理預設關閉。",settingsTitle:"保留設定",daysLabel:"完成後保留天數",
    enableLabel:"啟用自動清理",save:"儲存設定",previewTitle:"符合清理條件",previewNote:"依最後狀態變更時間計算。自動清理每小時執行一次。",
    archiveTitle:"所有可手動刪除的封存紀錄",remove:"永久刪除",confirm:"確定永久刪除此紀錄？無法復原。",
    enableConfirm:"啟用後符合條件的紀錄將自動永久刪除。確定啟用？",empty:"沒有符合條件的紀錄。",
    saved:"設定已儲存。",deleted:"紀錄已刪除。",error:"無法完成，請重新整理後再試。",totals:"已刪除紀錄總數",
    Completed:"已完成",Rejected:"已拒絕"},
  en:{brand:"Campus Found",back:"← Records",title:"Record cleanup",subtitle:"Manage archived completed and rejected claims.",
    notice:"Deletion cannot be undone. Automatic cleanup is off by default.",settingsTitle:"Retention settings",
    daysLabel:"Days to retain after final status",enableLabel:"Enable automatic cleanup",save:"Save settings",
    previewTitle:"Eligible for cleanup",previewNote:"Based on the last status change. Automatic cleanup runs hourly.",
    archiveTitle:"All archived records eligible for manual deletion",remove:"Delete permanently",
    confirm:"Permanently delete this record? This cannot be undone.",
    enableConfirm:"Enable automatic permanent deletion of eligible records?",empty:"No matching records.",
    saved:"Settings saved.",deleted:"Record deleted.",error:"Could not complete the request. Refresh and try again.",
    totals:"Total deleted",Completed:"Completed",Rejected:"Rejected"}
};
let language="zh", data=null, message="";
try { language=localStorage.getItem("campus-language")==="en"?"en":"zh"; } catch {}
const t=key=>words[language][key]||key;
function render() {
  $("home").textContent=language==="en"?"Home":"首頁";
  document.documentElement.lang=language==="en"?"en":"zh-Hant";
  for (const key of ["brand","back","title","subtitle","notice","settingsTitle","daysLabel","enableLabel",
                     "save","previewTitle","previewNote","archiveTitle"]) $(key).textContent=t(key);
  $("result").textContent=message?t(message):"";
  if (!data) return;
  $("days").value=data.days; $("enabled").checked=data.enabled;
  for (const [id,rows] of [["preview",data.candidates],["archive",data.archived]]) {
    const list=$(id); list.replaceChildren();
    if (!rows.length) { const p=document.createElement("p"); p.textContent=t("empty"); list.append(p); }
    for (const row of rows) {
      const card=document.createElement("article"); card.className="review-card";
      const info=document.createElement("p"); info.textContent=row.claim_number+" · "+t(row.status)+" · "+row.finished_at;
      card.append(info);
      if (id==="archive") {
        const button=document.createElement("button"); button.className="secondary"; button.textContent=t("remove");
        button.addEventListener("click",async()=>{
          if (!confirm(t("confirm"))) return;
          try { await post("/api/demo/retention/delete",{id:row.id}); message="deleted"; await load(); }
          catch { message="error"; $("result").textContent=t(message); }
        });
        card.append(button);
      }
      list.append(card);
    }
  }
  $("totals").textContent=t("totals")+" · "+data.totals.reduce((sum,row)=>sum+row.count,0);
}
async function post(path,body) {
  const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if (!r.ok) throw new Error();
}
async function load() {
  try { const r=await fetch("/api/demo/retention"); if (!r.ok) throw new Error(); data=await r.json(); render(); }
  catch { message="error"; $("result").textContent=t(message); }
}
$("settings").addEventListener("submit",async event=>{
  event.preventDefault();
  const enabled=$("enabled").checked, days=Number($("days").value);
  if (enabled && !data?.enabled && !confirm(t("enableConfirm"))) return;
  try { await post("/api/demo/retention/settings",{enabled,days}); message="saved"; await load(); }
  catch { message="error"; $("result").textContent=t(message); }
});
$("language").addEventListener("click",()=>{
  language=language==="en"?"zh":"en";
  try { localStorage.setItem("campus-language",language); } catch {}
  render();
});
render(); load();
