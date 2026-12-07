 const COLORS = { Work: "#7c5cff", Fitness: "#2ee6c5", Learning: "#ffc857", Social: "#ff6b81", Leisure: "#5ab0ff" };
const STORE_KEY = "pulse-activities";

const MOVIES = [
  { title: "Inception", genre: "Sci-Fi", year: 2010, mins: 148, text: "A thief enters dreams to plant an idea. Layered, tense, and endlessly rewatchable." },
  { title: "Interstellar", genre: "Sci-Fi", year: 2014, mins: 169, text: "A team travels through a wormhole to find humanity a new home." },
  { title: "The Dark Knight", genre: "Action", year: 2008, mins: 152, text: "Batman faces the Joker in a battle for the soul of Gotham." },
  { title: "Spirited Away", genre: "Animation", year: 2001, mins: 125, text: "A girl wanders into a spirit world and must work to free her parents." },
  { title: "Coco", genre: "Animation", year: 2017, mins: 105, text: "A boy who loves music journeys to the Land of the Dead. Warm and moving." },
  { title: "Parasite", genre: "Thriller", year: 2019, mins: 132, text: "A poor family schemes its way into a wealthy household. Sharp and surprising." },
  { title: "Knives Out", genre: "Thriller", year: 2019, mins: 130, text: "A detective investigates a novelist's death in a house full of suspects." },
  { title: "La La Land", genre: "Romance", year: 2016, mins: 128, text: "A musician and an actress chase their dreams, and each other, in Los Angeles." }
];

const $ = (id) => document.getElementById(id);
let activities = load();
let catFilter = "All";
let genreFilter = "All";

function load() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
  catch { return []; }
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(activities)); } catch {}
}
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 2200);
}
function addActivity(name, category, minutes, date) {
  activities.unshift({ id: Date.now() + Math.random(), name, category, minutes: Number(minutes), date });
  save();
  render();
}
function totalsByCategory() {
  const totals = {};
  Object.keys(COLORS).forEach((c) => (totals[c] = 0));
  activities.forEach((a) => (totals[a.category] = (totals[a.category] || 0) + a.minutes));
  return totals;
}
function fmt(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

/* ---------- Render: tracker ---------- */
function renderStats() {
  const totals = totalsByCategory();
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  const top = Object.entries(totals).sort((a, b) => b[1] - a[1])[0];
  $("heroCount").textContent = activities.length;
  $("heroHours").textContent = (sum / 60).toFixed(1) + "h";
  $("heroTop").textContent = sum ? top[0] : "–";

  $("bars").innerHTML = Object.entries(totals).map(([cat, m]) => {
    const pct = sum ? Math.round((m / sum) * 100) : 0;
    return `<div>
      <div class="bar-label"><span>${cat}</span><span>${fmt(m)}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${COLORS[cat]}"></div></div>
    </div>`;
  }).join("");
}

function renderFilters() {
  const cats = ["All", ...Object.keys(COLORS)];
  $("filters").innerHTML = cats.map((c) =>
    `<button class="chip ${c === catFilter ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
}

function renderList() {
  const items = activities.filter((a) => catFilter === "All" || a.category === catFilter);
  $("empty").hidden = items.length > 0;
  $("activityList").innerHTML = items.map((a) => `
    <li style="border-left-color:${COLORS[a.category]}">
      <div class="info"><strong>${escapeHtml(a.name)}</strong><small>${a.category} · ${a.date}</small></div>
      <span class="mins">${fmt(a.minutes)}</span>
      <button data-id="${a.id}" aria-label="Delete ${escapeHtml(a.name)}">&times;</button>
    </li>`).join("");
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function render() {
  renderStats();
  renderFilters();
  renderList();
}

/* ---------- Render: movies ---------- */
function renderGenres() {
  const genres = ["All", ...new Set(MOVIES.map((m) => m.genre))];
  $("genreFilters").innerHTML = genres.map((g) =>
    `<button class="chip ${g === genreFilter ? "active" : ""}" data-genre="${g}">${g}</button>`).join("");
}

function renderMovies(highlightTitle) {
  const list = MOVIES.filter((m) => genreFilter === "All" || m.genre === genreFilter);
  $("movieGrid").innerHTML = list.map((m) => `
    <article class="movie ${m.title === highlightTitle ? "highlight" : ""}">
      <img src="https://picsum.photos/seed/${encodeURIComponent(m.title)}/600/320" alt="" loading="lazy">
      <div class="movie-body">
        <span class="tag">${m.genre}</span>
        <h4>${m.title} (${m.year})</h4>
        <p>${m.text}</p>
        <button class="btn" data-movie="${m.title}">Watched it</button>
      </div>
    </article>`).join("");
}

/* ---------- Events ---------- */
$("activityForm").addEventListener("submit", (e) => {
  e.preventDefault();
  addActivity($("name").value.trim(), $("category").value, $("minutes").value, $("date").value);
  $("name").value = "";
  toast("Activity added");
});

$("filters").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat]");
  if (!b) return;
  catFilter = b.dataset.cat;
  renderFilters();
  renderList();
});

$("activityList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-id]");
  if (!b) return;
  activities = activities.filter((a) => String(a.id) !== b.dataset.id);
  save();
  render();
  toast("Activity deleted");
});

$("clearAll").addEventListener("click", () => {
  if (!activities.length) return;
  if (confirm("Delete all logged activities?")) {
    activities = [];
    save();
    render();
  }
});

$("genreFilters").addEventListener("click", (e) => {
  const b = e.target.closest("[data-genre]");
  if (!b) return;
  genreFilter = b.dataset.genre;
  renderGenres();
  renderMovies();
});

$("movieGrid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-movie]");
  if (!b) return;
  const m = MOVIES.find((x) => x.title === b.dataset.movie);
  addActivity(`Watched ${m.title}`, "Leisure", m.mins, $("date").value);
  toast(`${m.title} added to your tracker`);
});

$("randomMovie").addEventListener("click", () => {
  const pool = MOVIES.filter((m) => genreFilter === "All" || m.genre === genreFilter);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  renderMovies(pick.title);
  toast(`Tonight: ${pick.title}`);
  document.querySelector(".movie.highlight")?.scrollIntoView({ behavior: "smooth", block: "center" });
});

/* ---------- Init ---------- */
$("date").value = new Date().toISOString().slice(0, 10);
$("year").textContent = new Date().getFullYear();
render();
renderGenres();
renderMovies();