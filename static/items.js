const $ = id => document.getElementById(id);
const words = {
  zh: {
    brand:"校園拾物站", back:"← 認領工作台", pageTitle:"物品管理", subtitle:"新增、編輯及下架公開物品。",
    demoNote:"僅供本機展示。請勿輸入真實個資或證件內容。", listTitle:"物品清單", add:"新增物品",
    nameZh:"物品名稱（中文）", nameEn:"物品名稱（英文）", categoryLabel:"分類",
    locationZh:"拾獲地點（中文）", locationEn:"拾獲地點（英文）", dateLabel:"拾獲日期",
    artLabel:"示意圖", save:"儲存", edit:"編輯",
    active:"公開中", inactive:"已下架", empty:"目前沒有物品。", saved:"物品已儲存。",
    error:"無法儲存或載入物品，請確認欄位後再試。", newTitle:"新增物品", editTitle:"編輯物品",
    generic:"一般物品", earbuds:"耳機", bottle:"水壺", tote:"提袋", keys:"鑰匙", book:"筆記本", umbrella:"雨傘",
    hoodie:"外套", cap:"帽子", wallet:"皮夾", powerbank:"行動電源", phone:"手機", hairtie:"髮圈", keychain:"鑰匙圈"
  },
  en: {
    brand:"Campus Found", back:"← Claim workspace", pageTitle:"Item management", subtitle:"Create, edit and unpublish public listings.",
    demoNote:"Local demo only. Do not enter real personal information or document contents.", listTitle:"Item listings", add:"Add item",
    nameZh:"Item name (Chinese)", nameEn:"Item name (English)", categoryLabel:"Category",
    locationZh:"Found location (Chinese)", locationEn:"Found location (English)", dateLabel:"Date found",
    artLabel:"Illustration", save:"Save", edit:"Edit",
    active:"Published", inactive:"Unpublished", empty:"No items yet.", saved:"Listing saved.",
    error:"Could not save or load the listing. Check the fields and try again.", newTitle:"Add item", editTitle:"Edit item",
    generic:"General item", earbuds:"Earbuds", bottle:"Bottle", tote:"Tote", keys:"Keys", book:"Notebook", umbrella:"Umbrella",
    hoodie:"Hoodie", cap:"Cap", wallet:"Wallet", powerbank:"Power bank", phone:"Phone", hairtie:"Hair tie", keychain:"Keychain"
  }
};
let categories = [];
const art = ["generic","earbuds","bottle","tote","keys","book","umbrella","hoodie","cap","wallet","powerbank","phone","hairtie","keychain"];
let language = "zh", inventory = [], editing = null, feedback = "";
let pendingPhoto = null;
const photoKey = id => "campus-demo-photo-" + id;
try { language = localStorage.getItem("campus-language") === "en" ? "en" : "zh"; } catch {}
const t = key => words[language][key] || key;
function node(tag, text, className = "") {
  const n = document.createElement(tag);
  n.textContent = text; n.className = className;
  return n;
}
function translate() {
  document.documentElement.lang = language === "en" ? "en" : "zh-Hant";
  document.title = t("pageTitle") + " · " + t("brand");
  for (const key of ["brand","back","pageTitle","subtitle","demoNote","listTitle","add","nameZh",
                      "categoryLabel","locationZh","dateLabel","artLabel","save"]) $(key).textContent = t(key);
  const category = $("categoryInput").value;
  $("categoryInput").replaceChildren(...categories.map(([zh,en]) => new Option(language === "en" ? en : zh, zh)));
  if (category) $("categoryInput").value = category;
  const selectedArt = $("artInput").value;
  $("artInput").replaceChildren(...art.map(key => new Option(t(key), key)));
  if (selectedArt) $("artInput").value = selectedArt;
  $("editorTitle").textContent = t(editing ? "editTitle" : "newTitle");
  $("photoLabel").textContent = language === "en" ? "Demo photo (optional)" : "示範照片（選填）";
  $("nameZh").textContent = language === "en" ? "Item name" : "物品名稱";
  $("locationZh").textContent = language === "en" ? "Found location (general area)" : "拾獲地點（一般區域）";
  $("photoNote").textContent = language === "en" ? "Stored in this browser only. Photograph wallet exteriors only." : "照片僅儲存在此瀏覽器。皮夾請只拍外觀。";
  $("removePhoto").textContent = language === "en" ? "Remove photo" : "移除照片";
  render();
}
function render() {
  $("feedback").textContent = feedback ? t(feedback) : "";
  $("inventory").replaceChildren();
  if (!inventory.length) $("inventory").append(node("p",t("empty"),"empty"));
  for (const item of inventory) {
    const card = node("article","","review-card");
    const head = node("div","","review-head");
    head.append(node("h3",language === "en" ? item.name_en : item.name_zh),
      node("span",t(item.active ? "active" : "inactive"),"tag"));
    card.append(head, node("p",(language === "en" ? item.location_en : item.location_zh) + " · " + item.found_at,"meta"),
      node("p",language === "en" ? item.category_en : item.category_zh,"meta"));
    const actions = node("div","","review-actions");
    const edit = node("button",t("edit"),"primary");
    edit.type = "button";
    edit.addEventListener("click", () => openEditor(item));
    const remove = node("button",language === "en" ? "Delete listing" : "刪除物品","secondary");
    remove.type = "button";
    remove.addEventListener("click", async () => {
      if (!confirm(language === "en"
        ? "Delete this listing? It will disappear from item management and the directory. Linked claims will be retained."
        : "確定刪除此物品？物品將從管理清單與公開目錄移除，相關認領紀錄會保留。")) return;
      remove.disabled = true;
      try {
        const response = await fetch("/api/demo/items/delete", {
          method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id:item.id})
        });
        if (!response.ok) throw new Error();
        localStorage.removeItem(photoKey(item.id));
        feedback = "saved";
        await load();
      } catch {
        feedback = "error"; render(); remove.disabled = false;
      }
    });
    actions.append(edit,remove); card.append(actions); $("inventory").append(card);
  }
}
function openEditor(item = null) {
  editing = item;
  $("itemForm").reset();
  $("formFeedback").textContent = "";
  pendingPhoto = item ? localStorage.getItem(photoKey(item.id)) : null;
  showPhotoPreview();
  if (item) {
    for (const [key,value] of Object.entries(item)) {
      const field = $("itemForm").elements.namedItem(key);
      if (field) field.value = value;
    }
    $("itemForm").elements.item_name.value = language === "en" ? item.name_en : item.name_zh;
    $("itemForm").elements.item_location.value = language === "en" ? item.location_en : item.location_zh;
  } else {
    const now = new Date();
    $("itemForm").elements.found_at.value = [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
  }
  $("editorTitle").textContent = t(item ? "editTitle" : "newTitle");
  $("editor").showModal();
}
async function save(data) {
  const response = await fetch("/api/demo/items", {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data)
  });
  if (!response.ok) throw new Error();
  return response.json();
}
$("photoInput").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    pendingPhoto = canvas.toDataURL("image/jpeg", 0.75);
    showPhotoPreview();
  } catch { $("formFeedback").textContent = t("error"); }
});
function showPhotoPreview() {
  $("photoPreview").hidden = !pendingPhoto;
  if (pendingPhoto) $("photoPreview").src = pendingPhoto;
  else $("photoPreview").removeAttribute("src");
}
$("removePhoto").addEventListener("click", () => {
  pendingPhoto = null; $("photoInput").value = ""; showPhotoPreview();
});
async function load() {
  try {
    const response = await fetch("/api/demo/items");
    if (!response.ok) throw new Error();
    inventory = await response.json(); render();
  } catch { feedback = "error"; render(); }
}
$("itemForm").addEventListener("submit", async event => {
  event.preventDefault();
  $("save").disabled = true;
  try {
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const name = values.item_name.trim(), location = values.item_location.trim();
    const originalName = editing && (language === "en" ? editing.name_en : editing.name_zh);
    const originalLocation = editing && (language === "en" ? editing.location_en : editing.location_zh);
    values.name_zh = editing && name === originalName ? editing.name_zh : name;
    values.name_en = editing && name === originalName ? editing.name_en : name;
    values.location_zh = editing && location === originalLocation ? editing.location_zh : location;
    values.location_en = editing && location === originalLocation ? editing.location_en : location;
    delete values.item_name;
    delete values.item_location;
    const saved = await save({...values,id:editing ? editing.id : null,active:editing ? Boolean(editing.active) : true});
    if (pendingPhoto) localStorage.setItem(photoKey(saved.id), pendingPhoto);
    else localStorage.removeItem(photoKey(saved.id));
    $("editor").close(); feedback = "saved"; await load();
  } catch { $("formFeedback").textContent = t("error"); }
  finally { $("save").disabled = false; }
});
$("add").addEventListener("click", () => openEditor());
$("close").addEventListener("click", () => $("editor").close());
$("language").addEventListener("click", () => {
  language = language === "en" ? "zh" : "en";
  try { localStorage.setItem("campus-language",language); } catch {}
  translate();
});
fetch("/categories.json").then(response => response.json()).then(rows => {
  categories = rows;
  translate();
  load();
}).catch(() => { feedback = "error"; translate(); });
