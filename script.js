const API_KEY = "1007ab7e";

let currentFilter = "all";
let currentView = "grid";
let allMovies = [];

const searchInput = document.getElementById("searchInput");
const searchBtn   = document.getElementById("searchBtn");
const output      = document.getElementById("output");
const modalOverlay = document.getElementById("modalOverlay");
const modalContent = document.getElementById("modalContent");
const modalClose   = document.getElementById("modalClose");

searchBtn.addEventListener("click", searchMovie);
searchInput.addEventListener("keydown", e => { if (e.key === "Enter") searchMovie(); });
modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", e => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

document.querySelectorAll(".filter-chip").forEach(btn => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.type;
    document.querySelectorAll(".filter-chip").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderMovies();
  });
});

function searchMovie() {
  const query = searchInput.value.trim();
  if (!query) return;

  output.innerHTML = `<div class="loader"><span></span><span></span><span></span></div>`;

  fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=${API_KEY}`)
    .then(r => r.json())
    .then(data => {
      if (data.Response === "False") {
        output.innerHTML = `
          <div class="state-msg">
            <span class="state-icon">🔍</span>
            <h3>No results found</h3>
            <p>Try a different title or keyword</p>
          </div>`;
        return;
      }
      allMovies = data.Search;
      renderMovies();
    })
    .catch(() => {
      output.innerHTML = `
        <div class="state-msg">
          <span class="state-icon">⚠️</span>
          <h3>Something went wrong</h3>
          <p>Check your connection and try again</p>
        </div>`;
    });
}

// ── Render ──
function renderMovies() {
  const filtered = currentFilter === "all"
    ? allMovies
    : allMovies.filter(m => m.Type === currentFilter);

  output.innerHTML = `
    <div class="results-header">
      <p class="results-count"><span>${filtered.length}</span> result${filtered.length !== 1 ? "s" : ""}</p>
      <div class="view-toggle">
        <button class="view-btn ${currentView === "grid" ? "active" : ""}" data-view="grid" title="Grid view">⊞</button>
        <button class="view-btn ${currentView === "list" ? "active" : ""}" data-view="list" title="List view">☰</button>
      </div>
    </div>
    <div class="movies-grid${currentView === "list" ? " list-view" : ""}" id="moviesGrid">
      ${filtered.map((m, i) => buildCard(m, i)).join("")}
    </div>
  `;

 
  document.querySelectorAll(".view-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      currentView = btn.dataset.view;
      document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const grid = document.getElementById("moviesGrid");
      grid.className = "movies-grid" + (currentView === "list" ? " list-view" : "");
    });
  });

  
  document.querySelectorAll(".movie-card").forEach(card => {
    card.addEventListener("click", () => openModal(card.dataset.id));
  });
}

// ── Card HTML ──
function buildCard(m, i) {
  const hasPoster = m.Poster && m.Poster !== "N/A";
  const delay = `animation-delay:${i * 0.05}s`;
  const posterHtml = hasPoster
    ? `<img class="card-poster" src="${m.Poster}" alt="${escapeHtml(m.Title)}" loading="lazy">`
    : `<div class="card-poster-placeholder">🎞️</div>`;

  return `
    <div class="movie-card" data-id="${m.imdbID}" style="${delay}">
      <div class="card-poster-wrap">${posterHtml}</div>
      <div class="card-body">
        <p class="card-title">${escapeHtml(m.Title)}</p>
        <div class="card-meta">
          <span class="card-year">${m.Year}</span>
          <span class="card-type">${m.Type}</span>
        </div>
      </div>
    </div>`;
}

// ── Modal ──
function openModal(imdbID) {
  modalContent.innerHTML = `<div class="loader" style="padding:60px 20px"><span></span><span></span><span></span></div>`;
  modalOverlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  fetch(`https://www.omdbapi.com/?i=${imdbID}&plot=full&apikey=${API_KEY}`)
    .then(r => r.json())
    .then(m => {
      const hasPoster = m.Poster && m.Poster !== "N/A";

      modalContent.innerHTML = `
        <div class="modal-inner">
          ${hasPoster
            ? `<img class="modal-poster" src="${m.Poster}" alt="${escapeHtml(m.Title)}">`
            : `<div class="modal-poster-placeholder">🎞️</div>`}
          <div class="modal-content">
            <p class="modal-type">${m.Type} ${m.Genre && m.Genre !== "N/A" ? "· " + m.Genre : ""}</p>
            <h2 class="modal-title">${escapeHtml(m.Title)}</h2>
            <p class="modal-year">${m.Year}${m.Runtime && m.Runtime !== "N/A" ? " · " + m.Runtime : ""}</p>
            ${m.imdbRating && m.imdbRating !== "N/A"
              ? `<div class="modal-rating">⭐ ${m.imdbRating} <small>/ 10 IMDb</small></div>`
              : ""}
            ${m.Plot && m.Plot !== "N/A"
              ? `<div class="modal-detail"><label>Plot</label><p>${escapeHtml(m.Plot)}</p></div>`
              : ""}
            <div class="modal-divider"></div>
            ${m.Director && m.Director !== "N/A"
              ? `<div class="modal-detail"><label>Director</label><p>${escapeHtml(m.Director)}</p></div>`
              : ""}
            ${m.Actors && m.Actors !== "N/A"
              ? `<div class="modal-detail"><label>Cast</label><p>${escapeHtml(m.Actors)}</p></div>`
              : ""}
            ${m.Language && m.Language !== "N/A"
              ? `<div class="modal-detail"><label>Language</label><p>${escapeHtml(m.Language)}</p></div>`
              : ""}
          </div>
        </div>`;
    })
    .catch(() => {
      modalContent.innerHTML = `
        <div class="state-msg" style="padding:60px 20px">
          <span class="state-icon">⚠️</span>
          <h3>Failed to load</h3>
          <p>Try again later</p>
        </div>`;
    });
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  document.body.style.overflow = "";
}

// ── Utility ──
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}