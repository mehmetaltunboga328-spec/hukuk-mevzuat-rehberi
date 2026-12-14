const LAWS = [
  { no: "2709", title: "Türkiye Cumhuriyeti Anayasası" },
  { no: "4721", title: "Türk Medeni Kanunu" },
  { no: "6098", title: "Türk Borçlar Kanunu" },
  { no: "5237", title: "Türk Ceza Kanunu" },
  { no: "6100", title: "Hukuk Muhakemeleri Kanunu" },
  { no: "5271", title: "Ceza Muhakemesi Kanunu" },
  { no: "2004", title: "İcra ve İflas Kanunu" },
  { no: "6502", title: "Tüketicinin Korunması Hakkında Kanun" },
  { no: "2918", title: "Karayolları Trafik Kanunu" },
  { no: "5326", title: "Kabahatler Kanunu" },
  { no: "6325", title: "Hukuk Uyuşmazlıklarında Arabuluculuk Kanunu" },
  { no: "4857", title: "İş Kanunu" },
  { no: "6102", title: "Türk Ticaret Kanunu" }
];

const lawGrid = document.getElementById("lawGrid");
const articlesList = document.getElementById("articlesList");
const activeLawCode = document.getElementById("activeLawCode");
const activeLawTitle = document.getElementById("activeLawTitle");
const articleCount = document.getElementById("articleCount");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");

let currentArticles = [];
const cache = {};

LAWS.forEach((law) => {
  const btn = document.createElement("button");
  btn.className = "law-card";
  btn.dataset.no = law.no;
  btn.innerHTML = `<span class="num">${law.no} Sayılı Kanun</span><span class="name">${law.title}</span>`;
  btn.addEventListener("click", () => selectLaw(law, btn));
  lawGrid.appendChild(btn);
});

async function selectLaw(law, cardEl) {
  document.querySelectorAll(".law-card").forEach((c) => c.classList.remove("active"));
  cardEl.classList.add("active");

  activeLawCode.textContent = `${law.no} Sayılı Kanun`;
  activeLawTitle.textContent = law.title;
  searchInput.value = "";
  clearSearch.hidden = true;
  articlesList.innerHTML = `<div class="empty-state">Maddeler yükleniyor...</div>`;

  try {
    if (!cache[law.no]) {
      const res = await fetch(`data/${law.no}.json`);
      if (!res.ok) throw new Error("Veri dosyası henüz eklenmemiş.");
      cache[law.no] = await res.json();
    }
    currentArticles = cache[law.no];
    searchInput.disabled = false;
    renderArticles(currentArticles);
  } catch (err) {
    searchInput.disabled = true;
    articleCount.textContent = "";
    articlesList.innerHTML = `<div class="empty-state">${law.no} sayılı kanun verisi henüz eklenmedi (data/${law.no}.json).</div>`;
  }
}

function renderArticles(list, query = "") {
  articleCount.textContent = `${list.length} madde`;
  if (!list.length) {
    articlesList.innerHTML = `<div class="empty-state">Aramanızla eşleşen madde bulunamadı.</div>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  list.forEach((art) => {
    const div = document.createElement("article");
    div.className = "article-item";

    const header = art.baslik ? `Madde ${art.madde} – ${art.baslik}` : `Madde ${art.madde}`;
    div.innerHTML = `
      <div class="article-title">${highlight(header, query)}</div>
      <div class="article-text">${highlight(art.metin, query)}</div>
    `;
    fragment.appendChild(div);
  });

  articlesList.innerHTML = "";
  articlesList.appendChild(fragment);
}

function highlight(text, query) {
  if (!query) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`(${escaped})`, "gi"), "<mark>$1</mark>");
}

searchInput.addEventListener("input", (e) => {
  const q = e.target.value.trim();
  clearSearch.hidden = !q;

  if (!q) {
    renderArticles(currentArticles);
    return;
  }

  const lower = q.toLocaleLowerCase("tr-TR");
  const filtered = currentArticles.filter(
    (a) =>
      String(a.madde).toLocaleLowerCase("tr-TR") === lower ||
      String(a.madde).toLocaleLowerCase("tr-TR").startsWith(lower) ||
      (a.baslik && a.baslik.toLocaleLowerCase("tr-TR").includes(lower)) ||
      a.metin.toLocaleLowerCase("tr-TR").includes(lower)
  );
  renderArticles(filtered, q);
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  clearSearch.hidden = true;
  renderArticles(currentArticles);
});

let fontSize = 16;
document.getElementById("fontPlus").onclick = () => {
  fontSize = Math.min(22, fontSize + 1);
  document.documentElement.style.setProperty("--font-size", `${fontSize}px`);
};
document.getElementById("fontMinus").onclick = () => {
  fontSize = Math.max(13, fontSize - 1);
  document.documentElement.style.setProperty("--font-size", `${fontSize}px`);
};
document.getElementById("themeToggle").onclick = (e) => {
  document.body.classList.toggle("dark");
  e.target.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
};
