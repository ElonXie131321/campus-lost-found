const art = {
  glasses: '<g fill="#c7ddd5" stroke="#536b64" stroke-width="4"><rect x="23" y="43" width="48" height="34" rx="13"/><rect x="89" y="43" width="48" height="34" rx="13"/><path d="M71 54q9-9 18 0M23 50l-8-10m122 10 8-10" fill="none"/></g>',
  charger: '<rect x="46" y="35" width="60" height="55" rx="10" fill="#a7b9ae"/><path d="M59 35V19m24 16V19" stroke="#667c70" stroke-width="5"/><path d="M106 66q34 0 27 25t-34 14" fill="none" stroke="#667c70" stroke-width="4"/>',
  stationery: '<path d="M37 94l68-70 13 13-68 70-18 5z" fill="#d9ac68"/><path d="M37 94l13 13-18 5z" fill="#a47b4e"/><path d="M105 24l7-7 13 13-7 7z" fill="#819a8c"/>',
  hoodie: '<path d="M57 36q-3-22 23-25 26 3 23 25l19 12 17 36-17 8-16-24v38H54V68L38 92l-17-8 17-36z" fill="#78847e"/><path d="M57 36q23 21 46 0M80 48v56M61 83h13m12 0h13" fill="none" stroke="#b8c6bb" stroke-width="3"/>',
  cap: '<path d="M33 66q0-43 45-46 40 0 47 46z" fill="#496e87"/><path d="M33 65q48-8 92 0l19 13q-31 17-84 0z" fill="#34576d"/><path d="M79 21q-18 17-18 43" fill="none" stroke="#88a6b5" stroke-width="3"/>',
  wallet: '<rect x="30" y="32" width="100" height="65" rx="9" fill="#936344"/><path d="M38 42h82v45H38z" fill="none" stroke="#c89a70" stroke-width="2"/><rect x="100" y="52" width="34" height="22" rx="5" fill="#70462f"/><circle cx="112" cy="63" r="3" fill="#d6ae78"/>',
  powerbank: '<rect x="50" y="12" width="60" height="96" rx="12" fill="#e7e5dc" stroke="#8c9b90" stroke-width="2"/><path d="M64 21h13m7 0h12" stroke="#64776c" stroke-width="4" stroke-linecap="round"/><circle cx="67" cy="91" r="3" fill="#679a7c"/>',
  phone: '<rect x="52" y="7" width="56" height="106" rx="10" fill="#5e7772"/><rect x="57" y="15" width="46" height="88" rx="6" fill="#acc9bf"/><path d="M62 73l36-39v15L62 88z" fill="#c8dfd5"/>',
  hairtie: '<ellipse cx="80" cy="60" rx="39" ry="31" fill="none" stroke="#394c47" stroke-width="12"/><ellipse cx="80" cy="60" rx="42" ry="34" fill="none" stroke="#71847b" stroke-width="2"/>',
  keychain: '<circle cx="75" cy="29" r="18" fill="none" stroke="#879b91" stroke-width="5"/><path d="M80 46l8 18 20 3-15 14 4 20-17-10-18 10 4-20-15-14 21-3z" fill="#d4a760" stroke="#a37c43" stroke-width="2"/>',
  generic: '<path d="M39 42l41-20 41 20-41 21z" fill="#d9b47a"/><path d="M39 42v40l41 21V63z" fill="#c69a5e"/><path d="M80 63l41-21v40l-41 21z" fill="#e8c994"/>',
  document: '<rect x="35" y="26" width="90" height="65" rx="8" fill="#a3b7ae"/><rect x="45" y="38" width="24" height="30" rx="4" fill="#dce8df"/><path d="M78 43h32m-32 10h25m-25 10h30M45 78h65" stroke="#e8f0e6" stroke-width="4" stroke-linecap="round"/>',
  earbuds: '<rect x="35" y="47" width="90" height="56" rx="23" fill="#344c49"/><path d="M36 69h88" stroke="#a4c1b2"/><circle cx="80" cy="85" r="3" fill="#b6d3b6"/><path d="M50 35q-10-14 3-20t19 5l4 14q1 8-7 9l-4-12" fill="#536b64"/><path d="M105 35q10-14-3-20t-19 5l-4 14q-1 8 7 9l4-12" fill="#536b64"/>',
  bottle: '<rect x="65" y="10" width="30" height="19" rx="5" fill="#426375"/><path d="M64 28q-8 8-8 20v49q0 12 12 12h24q12 0 12-12V48q0-12-8-20z" fill="#365d76"/><path d="M66 45v48" stroke="#83a7b9" stroke-width="4" stroke-linecap="round"/>',
  tote: '<path d="M58 47V31q0-19 22-19t22 19v16" fill="none" stroke="#68776b" stroke-width="8"/><path d="M34 43h92l-7 62H41z" fill="#a4afa1"/><path d="M58 43v18m44-18v18" stroke="#65776b" stroke-width="6"/>',
  keys: '<circle cx="65" cy="35" r="17" fill="none" stroke="#758b83" stroke-width="6"/><path d="M73 48l28 36-9 8-7-9 5-5-8-5 3-5-19-15z" fill="#a4b3a9"/><path d="M55 49L38 90l10 4 5-11 8 2 3-8-8-3 10-22" fill="#839a8e"/>',
  book: '<rect x="44" y="14" width="72" height="91" rx="6" fill="#49836a"/><path d="M54 15v89" stroke="#a0c2a1" stroke-width="3"/><path d="M69 39h31m-31 9h23" stroke="#b8d3ae" stroke-width="3"/>',
  umbrella: '<path d="M25 58q8-42 55-42t55 42q-14-9-27 0-14-9-28 0-14-9-28 0-13-9-27 0z" fill="#e6cfa4"/><path d="M80 16v78q0 15 13 15t13-13" fill="none" stroke="#806c50" stroke-width="4" stroke-linecap="round"/><path d="M80 17q-24 9-28 40m28-40q24 9 28 40" fill="none" stroke="#b49d76" stroke-width="2"/>'
};
const colors = {earbuds:"#dcebe4",bottle:"#dfeaf0",tote:"#eae8db",keys:"#f2e5ce",book:"#dcebd9",umbrella:"#eee4d5",document:"#dce8df",generic:"#eee4d5",hoodie:"#e2e8df",cap:"#dfeaf0",wallet:"#eee1d2",powerbank:"#dfeae3",phone:"#dcebe4",hairtie:"#e9e4d9",keychain:"#f2e5ce"};
const categoryArt = {
  "手機":"phone","行動電源":"powerbank","充電器與線材":"charger","耳機":"earbuds",
  "電子產品":"powerbank","衣物":"hoodie","帽子":"cap","皮夾":"wallet","包袋":"tote",
  "髮飾":"hairtie","眼鏡":"glasses","鑰匙":"keys","鑰匙圈":"keychain","雨傘":"umbrella",
  "文具":"stationery","教科書":"book","生活用品":"bottle"
};
function itemArtwork(box, item) {
  const illustration = item.illustration && item.illustration !== "generic" && art[item.illustration]
    ? item.illustration : (categoryArt[item.category_zh] || "generic");
  box.style.background = colors[illustration] || "#e1e9df";
  box.innerHTML = '<svg viewBox="0 0 160 120" aria-hidden="true">' + (art[illustration] || "") + '</svg>';
  try {
    const photo = localStorage.getItem("campus-demo-photo-" + item.id);
    if (photo) {
      const image = document.createElement("img");
      image.src = photo;
      image.alt = english ? item.name_en : item.name_zh;
      box.replaceChildren(image);
    }
  } catch {}
}
let categories = [["","全部分類","All categories"]];
let english = false;
try { english = localStorage.getItem("campus-language") === "en"; } catch {}
let requestNumber = 0;
const $ = id => document.getElementById(id);
function translate() {
  document.documentElement.lang = english ? "en" : "zh-Hant";
  $("brand").textContent = english ? "Campus Found" : "校園拾物站";
  $("title").innerHTML = english ? "Find what you<br>left behind." : "遺失的物品，<br>在這裡找回。";
  $("intro").textContent = english ? "Browse campus finds and start a claim for your belongings." : "集中瀏覽校園拾獲物品，找到線索，開啟認領流程。";
  $("listTitle").textContent = english ? "Found items" : "拾獲物品";
  $("search").placeholder = english ? "Search items or locations" : "搜尋物品名稱或地點";
  const guideEnglish = {
    guideTitle:"Rules and claim guidelines",
    guideIntro:"Read before claiming. Includes instructions for lost IDs.",
    guideClaimsTitle:"Claiming everyday items",
    guideClaim1:"Confirm the item may belong to you before submitting a claim.",
    guideClaim2:"Provide the approximate time and place of loss and a distinctive detail absent from the listing.",
    guideClaim3:"Save your claim number and arrange collection after review.",
    guideFoundTitle:"I found an item",
    guideFound1:"Submit a found-item report for staff review, then hand the item to the campus service desk.",
    guideFound2:"Contact the desk first to confirm how to hand over the item. Do not share personal information on the item.",
    guidePrivacyTitle:"Personal information and IDs",
    guidePrivacy1:"Do not include national ID numbers, document numbers or unnecessary personal information in a claim.",
    guidePrivacy2:"For a lost national ID, student ID or passport, contact the campus service desk for in-person verification and collection.",
    guidePrivacy3:"Do not upload or share ID photos. Hand found IDs to the campus service desk.",
    contactTitle:"Contact the campus service desk", phoneLabel:"Phone", emailLabel:"Email",
    contactPlaceholder:"Demo placeholders only. Use the university's official contact information when available."
  };
  const guideChinese = {
    guideTitle:"使用規則與認領指南", guideIntro:"認領前請閱讀，並了解遺失證件的處理方式。",
    guideClaimsTitle:"認領一般物品", guideClaim1:"請確認物品可能屬於自己，再提交申請。",
    guideClaim2:"提供大約遺失時間、地點及清單未公開的辨識特徵。",
    guideFoundTitle:"我撿到物品",
    guideFound1:"可先通報拾獲物品供工作人員審核，再將物品交給校方服務窗口。",
    guideFound2:"可先聯絡服務窗口確認交付方式。請勿公開物品上的個人資料。",
    guideClaim3:"請保存認領編號，並依審核結果安排領取。",
    guidePrivacyTitle:"個人資料與證件",
    guidePrivacy1:"請勿在申請內容填寫身分證字號、證件號碼或其他不必要的個資。",
    guidePrivacy2:"若遺失身分證、學生證或護照，請洽校方服務窗口辦理現場確認與領取。",
    guidePrivacy3:"請勿上傳或公開證件照片。拾獲證件時請交給校方服務窗口。",
    contactTitle:"聯絡校方服務窗口", phoneLabel:"電話", emailLabel:"電子郵件",
    contactPlaceholder:"以上為展示用佔位資料，請以校方正式聯絡方式為準。"
  };
  for (const [id, value] of Object.entries(english ? guideEnglish : guideChinese)) $(id).textContent = value;
  $("trackButton").textContent = english ? "Track claim" : "查詢進度";
  $("reportLink").textContent = english ? "Report found item" : "通報拾獲物品";
  $("staffLink").textContent = english ? "Staff demo" : "管理展示";
  $("trackTitle").textContent = english ? "Track claim" : "查詢認領進度";
  $("numberLabel").textContent = english ? "Claim number" : "認領編號";
  $("contactLabel").textContent = english ? "Contact used in your claim" : "申請時的聯絡方式";
  $("trackSubmit").textContent = english ? "Look up" : "查詢";
  const selected = $("category").value;
  $("category").replaceChildren(...categories.map(([value, zh, en]) => new Option(english ? en : zh, value)));
  $("category").value = selected || "";
}
const statusLabels = {Pending:"待審核", Approved:"已核准", Rejected:"已拒絕", Completed:"已完成"};
$("trackButton").addEventListener("click", () => {
  $("trackResult").textContent = "";
  $("trackDialog").showModal();
});
$("closeTrack").addEventListener("click", () => $("trackDialog").close());
$("trackForm").addEventListener("submit", async event => {
  event.preventDefault();
  $("trackResult").textContent = "";
  try {
    const response = await fetch("/api/claims/track", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))
    });
    if (!response.ok) throw new Error("Not found");
    const result = await response.json();
    $("trackResult").textContent = result.claim_number + " · " + (english ? result.status : statusLabels[result.status]);
  } catch {
    $("trackResult").textContent = english ? "Claim not found. Check your details." : "找不到申請，請確認資料。";
  }
});
async function loadItems() {
  const current = ++requestNumber;
  const params = new URLSearchParams({q:$("search").value, category:$("category").value});
  try {
    const response = await fetch("/api/items?" + params);
    if (!response.ok) throw new Error("Request failed");
    const items = await response.json();
    if (current !== requestNumber) return;
    $("count").textContent = english ? items.length + " items" : "共 " + items.length + " 件";
    $("items").replaceChildren();
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = english ? "No matching items found." : "找不到符合條件的物品。";
      $("items").append(empty);
    }
    for (const item of items) {
      const card = document.createElement("article");
      card.className = "card";
      const artBox = document.createElement("div");
      artBox.className = "art";
      itemArtwork(artBox, item);
      const body = document.createElement("div");
      body.className = "card-body";
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = english ? item.category_en : item.category_zh;
      const name = document.createElement("h3");
      name.textContent = english ? item.name_en : item.name_zh;
      const location = document.createElement("p");
      location.className = "meta";
      location.textContent = (english ? "Found at · " : "拾獲地點 · ") + (english ? item.location_en : item.location_zh);
      const date = document.createElement("p");
      date.className = "meta";
      date.textContent = (english ? "Date · " : "拾獲日期 · ") + item.found_at;
      const details = document.createElement("button");
      details.className = "detail-button";
      details.type = "button";
      details.textContent = english ? "View details →" : "查看詳情 →";
      details.addEventListener("click", () => showDetails(item));
      body.append(tag, name, location, date, details);
      card.append(artBox, body);
      $("items").append(card);
    }
  } catch (error) {
    if (current === requestNumber) $("items").textContent = english ? "Unable to load items. Please refresh." : "無法載入物品，請重新整理。";
  }
}
function showDetails(item) {
  const content = $("detailContent");
  content.replaceChildren();
  const artBox = document.createElement("div");
  artBox.className = "art detail-art";
  itemArtwork(artBox, item);
  const title = document.createElement("h2");
  title.id = "detailTitle";
  title.textContent = english ? item.name_en : item.name_zh;
  $("detailDialog").setAttribute("aria-labelledby", "detailTitle");
  const info = document.createElement("p");
  info.className = "meta";
  info.textContent = (english ? item.location_en : item.location_zh) + " · " + item.found_at;
  if (item.sensitive) {
    const instructions = document.createElement("p");
    instructions.className = "demo-note";
    instructions.textContent = english
      ? "This item may contain personal information. Contact the campus service desk to arrange in-person collection. Do not submit or upload identity documents online."
      : "此物品涉及個人資料。請洽校方服務窗口辦理現場認領，勿在線上提交或上傳身分證件。";
    content.append(artBox, title, info, instructions);
    $("detailDialog").showModal();
    return;
  }
  const heading = document.createElement("h3");
  heading.textContent = english ? "Submit a claim" : "提交認領申請";
  const note = document.createElement("p");
  note.className = "form-note";
  note.textContent = english ? "For this demo, use fictional details only." : "此為展示版本，請使用虛構資料。";
  const form = document.createElement("form");
  const fields = [
    ["name", english ? "Your name" : "申請人姓名", 100],
    ["contact", english ? "Contact email or phone" : "聯絡方式（電子郵件或電話）", 200],
    ["lost_when", english ? "When did you lose it? (approximate is fine)" : "大約何時遺失？", 100],
    ["lost_where", english ? "Where did you last have it?" : "最後一次看見物品的地點", 200],
    ["distinctive", english ? "Distinctive detail not shown in the listing (optional)" : "清單未公開的辨識特徵（選填）", 1000],
    ["reason", english ? "Additional notes (optional)" : "補充說明（選填）", 2000]
  ];
  for (const [key, labelText, max] of fields) {
    const label = document.createElement("label");
    label.className = "field";
    label.textContent = labelText + (["name","contact","lost_when","lost_where"].includes(key) ? " *" : "");
    const input = document.createElement(["reason","distinctive"].includes(key) ? "textarea" : "input");
    input.name = key;
    input.required = ["name","contact","lost_when","lost_where"].includes(key);
    input.maxLength = max;
    if (key === "reason") input.rows = 3;
    label.append(input);
    form.append(label);
  }
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "primary";
  submit.textContent = english ? "Submit claim" : "送出申請";
  const message = document.createElement("p");
  message.setAttribute("role", "status");
  form.append(submit, message);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    submit.disabled = true;
    message.textContent = "";
    try {
      const values = Object.fromEntries(new FormData(form));
      const response = await fetch("/api/claims", {
        method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({...values, item_id: item.id})
      });
      if (!response.ok) throw new Error("Submission failed");
      const result = await response.json();
      form.replaceChildren();
      const confirmation = document.createElement("div");
      confirmation.className = "confirmation";
      confirmation.setAttribute("role", "status");
      const label = document.createElement("p");
      label.textContent = english ? "Claim submitted. Save your claim number." : "申請已送出，請保存認領編號。";
      const number = document.createElement("strong");
      number.textContent = result.claim_number;
      const status = document.createElement("p");
      status.textContent = english ? "Status · Pending" : "目前狀態 · 待審核";
      confirmation.append(label, number, status);
      form.append(confirmation);
    } catch (error) {
      message.textContent = english ? "Could not submit. Please check the fields and try again." : "送出失敗，請確認欄位後再試一次。";
      submit.disabled = false;
    }
  });
  content.append(artBox, title, info, heading, note, form);
  $("detailDialog").showModal();
}
$("closeDialog").addEventListener("click", () => $("detailDialog").close());
$("language").addEventListener("click", () => {
  english = !english;
  try { localStorage.setItem("campus-language", english ? "en" : "zh"); } catch {}
  translate();
  loadItems();
});
$("search").addEventListener("input", loadItems);
$("category").addEventListener("change", loadItems);
fetch("/categories.json").then(response => response.json()).then(rows => {
  categories.push(...rows.map(([zh,en]) => [zh,zh,en]));
  translate();
  loadItems();
}).catch(() => { translate(); loadItems(); });
if (new URLSearchParams(location.search).get("track") === "1") $("trackButton").click();
