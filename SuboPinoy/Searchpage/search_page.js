const searchInput = document.getElementById("search-input");
const clearBtn = document.getElementById("clear-btn");
const filterPills = document.querySelectorAll(".pill");
const resultsCount = document.getElementById("results-count");
const sortBtn = document.getElementById("sort-btn");
const resultsList = document.getElementById("results-list");

let activeCategory = "all";
let sortByQuickest = false;

function renderSearchGrid() {
  const query = searchInput.value.trim();
  const lowerQuery = query.toLowerCase();

  let matches = window.SuboSearchEngine.getAllDishes().filter(function (dish) {
    const matchesText = dish.name.toLowerCase().includes(lowerQuery);
    const matchesCategory =
      activeCategory === "all" ||
      dish.category.toLowerCase() === activeCategory;
    return matchesText && matchesCategory;
  });

  if (sortByQuickest) {
    matches = matches.slice().sort(function (a, b) {
      return a.minutes - b.minutes;
    });
  }

  resultsCount.textContent = query
    ? `${matches.length} result(s) for "${query}"`
    : `${matches.length} recipe(s) found`;

  resultsList.innerHTML = "";

  if (matches.length === 0) {
    resultsList.innerHTML = `<div class="empty-state">No Pinoy dishes found matching "${query}".</div>`;
    return;
  }

  matches.forEach(function (dish) {
    const card = document.createElement("article");
    card.className = "recipe-card";

    const highlightedName = window.SuboSearchEngine.highlightMatch(dish.name, query);
    const infoLink = window.SuboSearchEngine.getInfoPageLink(dish.id);

    card.innerHTML = `
      <img src="${dish.image}" alt="${dish.name}" class="recipe-thumb" />
      <h3 class="recipe-title">${highlightedName}</h3>
      <div class="card-bottom">
        <div class="card-meta">
          <span class="category-tag">${dish.category}</span>
          <span>🍲 ${dish.difficulty}</span>
          <span>🕓 ${dish.time}</span>
        </div>
        <a href="${infoLink}" class="arrow-btn" aria-label="View ${dish.name}">→</a>
      </div>
    `;

    resultsList.appendChild(card);
  });
}

searchInput.addEventListener("input", renderSearchGrid);

clearBtn.addEventListener("click", function () {
  searchInput.value = "";
  renderSearchGrid();
  searchInput.focus();
});

sortBtn.addEventListener("click", function () {
  sortByQuickest = !sortByQuickest;
  sortBtn.textContent = sortByQuickest ? "Quickest ↑" : "Best Match ↓";
  renderSearchGrid();
});

filterPills.forEach(function (pill) {
  pill.addEventListener("click", function () {
    filterPills.forEach(function (p) {
      p.classList.remove("active");
    });
    pill.classList.add("active");
    activeCategory = pill.dataset.filter;
    renderSearchGrid();
  });
});

renderSearchGrid();