(() => {
  const header = document.querySelector("header");
  if (!header) return;
  const bar = document.createElement("nav");
  bar.className = "site-menus wrap";
  bar.setAttribute("aria-label", "Website navigation");
  const groups = [
    {zh:"一般使用", en:"General", links:[
      ["/","首頁與物品清單","Home and directory"],
      ["/report.html","通報拾獲物品","Report a found item"],
      ["/?track=1","查詢認領進度","Track a claim"]
    ]},
    {zh:"工作人員", en:"Staff", links:[
      ["/staff.html","認領工作台","Claim workspace"],
      ["/items.html","物品管理","Manage items"],
      ["/reports.html","拾獲通報","Found reports"],
      ["/records.html","紀錄表","Records"],
      ["/retention.html","紀錄清理","Record cleanup"]
    ]}
  ];
  const menus = groups.map(group => {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const list = document.createElement("div");
    list.className = "menu-links";
    for (const [href, zh, en] of group.links) {
      const link = document.createElement("a");
      link.href = href;
      link.dataset.zh = zh; link.dataset.en = en;
      if (href === location.pathname && !location.search) link.setAttribute("aria-current","page");
      list.append(link);
    }
    details.append(summary, list);
    details.addEventListener("toggle", () => {
      if (details.open) for (const other of menus) if (other !== details) other.open = false;
    });
    bar.append(details);
    return details;
  });
  header.append(bar);
  function translate() {
    let en = false;
    try { en = localStorage.getItem("campus-language") === "en"; } catch {}
    menus.forEach((menu, index) => {
      menu.querySelector("summary").textContent = en ? groups[index].en : groups[index].zh;
      for (const link of menu.querySelectorAll("a")) link.textContent = en ? link.dataset.en : link.dataset.zh;
    });
  }
  document.getElementById("language")?.addEventListener("click", translate);
  document.addEventListener("click", event => {
    if (!bar.contains(event.target)) for (const menu of menus) menu.open = false;
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") for (const menu of menus) {
      if (menu.open) { menu.open = false; menu.querySelector("summary").focus(); }
    }
  });
  translate();
})();
