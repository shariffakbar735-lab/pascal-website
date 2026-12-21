const menu = document.querySelector("#menu");
const nav = document.querySelector("#navigation");
function setOpen(value) {
  menu.setAttribute("aria-expanded", String(value));
  nav.classList.toggle("open", value);
}
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  setOpen(open);
  if (open) nav.querySelector("a").focus();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setOpen(false);
    menu.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("header")) setOpen(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) setOpen(false);
});
for (const group of document.querySelectorAll("[data-tabs]")) {
  const tabs = [...group.querySelectorAll("[role=tab]")];
  const bar = group.querySelector("[role=tablist]");
  function select(tab) {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.tabIndex = 0;
    }
    bar.style.setProperty("--index", tabs.indexOf(tab));
  }
  bar.style.setProperty("--tabs", tabs.length);
  for (const tab of tabs) tab.addEventListener("click", () => select(tab));
  bar.addEventListener("keydown", (e) => {
    const n = tabs.indexOf(e.target);
    const k = { ArrowLeft: n - 1, ArrowRight: n + 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    const next = tabs[(k + tabs.length) % tabs.length];
    select(next);
    next.focus();
  });
  function fromHash() {
    const target = tabs.find((t) => "#" + t.id === location.hash);
    if (target) select(target);
  }
  select(tabs[0]);
  fromHash();
  window.addEventListener("hashchange", fromHash);
}
const dialog = document.querySelector("dialog");
for (const shot of document.querySelectorAll(".shot")) {
  shot.addEventListener("click", () => {
    const img = shot.querySelector("img");
    const big = dialog.querySelector("img");
    big.src = img.src;
    big.alt = img.alt;
    dialog.showModal();
  });
}
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
const search = document.querySelector(".search input");
if (search)
  search.addEventListener("input", () => {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const section of document.querySelectorAll(".topics")) {
      let matches = 0;
      for (const a of section.querySelectorAll("a")) {
        const text = (a.innerText + " " + a.dataset.topics).toLowerCase();
        a.hidden = !terms.every((t) => text.includes(t));
        if (!a.hidden) matches++;
      }
      section.hidden = !matches;
      count += matches;
    }
    document.getElementById("count").textContent = count
      ? count + " matching " + (count === 1 ? "guide" : "guides")
      : "No matching guides. Try another search.";
  });
for (const b of document.querySelectorAll("[data-copy]")) {
  const original = b.innerHTML;
  const content = b.parentElement.querySelector("code");
  let timer;
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(content.textContent);
      b.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(content);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      b.textContent = "Ctrl+C";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (b.innerHTML = original), 1600);
  });
}
