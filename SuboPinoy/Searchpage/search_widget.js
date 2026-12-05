(function () {
  // Master dish list used across the search dropdown and search page
  const defaultDishes = [
    {
      id: "chicken-adobo",
      name: "Chicken Adobo",
      difficulty: "Easy",
      time: "45 mins",
      minutes: 45,
      category: "chicken",
      image: "https://i.pinimg.com/736x/a5/95/dc/a595dcfe363437bc112efc69ec0c20a6.jpg"
    },
    {
      id: "pork-sinigang",
      name: "Pork Sinigang",
      difficulty: "Medium",
      time: "1 hr",
      minutes: 60,
      category: "soup",
      image: "https://i.pinimg.com/736x/c3/2f/08/c32f0879160b9fdf0ab68262f9df56f3.jpg"
    },
    {
      id: "beef-caldereta",
      name: "Beef Caldereta",
      difficulty: "Medium",
      time: "2 hrs",
      minutes: 120,
      category: "beef",
      image: "https://i.pinimg.com/736x/52/b6/90/52b6902e073598e2816e91f87b75afe0.jpg"
    },
    {
      id: "lumpia",
      name: "Lumpia",
      difficulty: "Easy",
      time: "30 mins",
      minutes: 30,
      category: "appetizer",
      image: "https://i.pinimg.com/736x/c4/25/37/c42537aa3cd6e6650eae15216ac0f8b1.jpg"
    },
    {
      id: "pork-menudo",
      name: "Pork Menudo",
      difficulty: "Medium",
      time: "50 mins",
      minutes: 50,
      category: "pork",
      image: "https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=400"
    },
    {
      id: "pork-kare-kare",
      name: "Pork Kare-Kare",
      difficulty: "Hard",
      time: "1 hr",
      minutes: 60,
      category: "pork",
      image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400"
    },
    {
      id: "beef-mechado",
      name: "Beef Mechado",
      difficulty: "Medium",
      time: "1 hr 45 mins",
      minutes: 105,
      category: "beef",
      image: "https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=400"
    },
    {
      id: "tokwat-baboy",
      name: "Tokwa’t Baboy",
      difficulty: "Easy",
      time: "35 mins",
      minutes: 35,
      category: "appetizer",
      image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400"
    },
    {
      id: "lechon-kawali",
      name: "Lechon Kawali",
      difficulty: "Medium",
      time: "1 hr 15 mins",
      minutes: 75,
      category: "pork",
      image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400"
    },
    {
      id: "pancit-canton",
      name: "Pancit Canton",
      difficulty: "Easy",
      time: "30 mins",
      minutes: 30,
      category: "appetizer",
      image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400"
    },
    {
      id: "chicken-tinola",
      name: "Chicken Tinola",
      difficulty: "Easy",
      time: "45 mins",
      minutes: 45,
      category: "soup",
      image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400"
    },
    {
      id: "halo-halo",
      name: "Halo-Halo",
      difficulty: "Easy",
      time: "20 mins",
      minutes: 20,
      category: "appetizer",
      image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400"
    }
  ];

  // Converts cooking time strings into total minutes for sorting
  function parseMinutes(timeText) {
    if (!timeText) return 30;
    const text = timeText.toLowerCase();
    let total = 0;
    const hrs = text.match(/(\d+)\s*h/);
    const mins = text.match(/(\d+)\s*m/);
    if (hrs) total += parseInt(hrs[1], 10) * 60;
    if (mins) total += parseInt(mins[1], 10);
    return total || 30;
  }

  // Merges built-in dishes with custom dishes stored in localStorage
  function getAllDishes() {
    const raw = localStorage.getItem("suboCustomRecipes");
    const custom = raw ? JSON.parse(raw) : [];
    const formattedCustom = custom.map(function (item) {
      return {
        id: item.id || item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: item.name,
        difficulty: item.difficulty || "Easy",
        time: item.time || "30 mins",
        minutes: parseMinutes(item.time),
        category: (item.category || "chicken").toLowerCase(),
        image: item.image || "https://i.pinimg.com/736x/a5/95/dc/a595dcfe363437bc112efc69ec0c20a6.jpg"
      };
    });
    return [...formattedCustom, ...defaultDishes];
  }

  // Wraps matching search characters in a highlight span
  function highlightMatch(text, query) {
    if (!query) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "gi");
    return text.replace(regex, `<span class="subo-highlight">$1</span>`);
  }

  // Builds the target URL pointing to Infopage/info_page.html with the dish ID
  function getInfoPageLink(dishId) {
    const currentFile = window.location.pathname.split("/").pop();
    if (currentFile.toLowerCase().includes("info_page")) {
      return `${currentFile}?id=${encodeURIComponent(dishId)}`;
    }
    return `../Infopage/info_page.html?id=${encodeURIComponent(dishId)}`;
  }

  // Exposes shared search helpers to search_page.js
  window.SuboSearchEngine = {
    getAllDishes: getAllDishes,
    highlightMatch: highlightMatch,
    getInfoPageLink: getInfoPageLink
  };

  // Attaches the live dropdown menu to #searchInput or #recipeSearch
  function initSearchWidget() {
    const searchInput =
      document.getElementById("searchInput") ||
      document.getElementById("recipeSearch");

    if (!searchInput) return;

    const searchBarBox = searchInput.closest(".search-bar");
    if (!searchBarBox) return;

    searchBarBox.classList.add("subo-search-anchor");

    // Creates and injects the dropdown container inside .search-bar
    const dropdown = document.createElement("div");
    dropdown.className = "subo-search-dropdown";
    dropdown.innerHTML = `
      <div class="subo-dropdown-pills">
        <button type="button" class="subo-dropdown-pill active" data-filter="all">All</button>
        <button type="button" class="subo-dropdown-pill" data-filter="chicken">Chicken</button>
        <button type="button" class="subo-dropdown-pill" data-filter="pork">Pork</button>
        <button type="button" class="subo-dropdown-pill" data-filter="beef">Beef</button>
        <button type="button" class="subo-dropdown-pill" data-filter="soup">Soup</button>
        <button type="button" class="subo-dropdown-pill" data-filter="appetizer">Appetizer</button>
      </div>
      <div class="subo-dropdown-meta">
        <span class="subo-dropdown-count">0 recipes</span>
        <button type="button" class="subo-dropdown-sort">Best Match ↓</button>
      </div>
      <ul class="subo-dropdown-list"></ul>
    `;

    searchBarBox.appendChild(dropdown);

    const listEl = dropdown.querySelector(".subo-dropdown-list");
    const countEl = dropdown.querySelector(".subo-dropdown-count");
    const sortBtn = dropdown.querySelector(".subo-dropdown-sort");
    const pillBtns = dropdown.querySelectorAll(".subo-dropdown-pill");

    let activeFilter = "all";
    let sortByQuickest = false;

    // Filters dishes, sorts results, and renders dropdown items
    function renderDropdown() {
      const query = searchInput.value.trim();
      const lowerQuery = query.toLowerCase();

      // Calls getAllDishes() and filters by keyword and category
      let matches = getAllDishes().filter(function (dish) {
        const matchesName = dish.name.toLowerCase().includes(lowerQuery);
        const matchesCategory =
          activeFilter === "all" ||
          dish.category.toLowerCase() === activeFilter;
        return matchesName && matchesCategory;
      });

      if (sortByQuickest) {
        matches = matches.slice().sort(function (a, b) {
          return a.minutes - b.minutes;
        });
      }

      countEl.textContent = query
        ? `${matches.length} result(s) for "${query}"`
        : `${matches.length} recipe(s) available`;

      listEl.innerHTML = "";

      if (matches.length === 0) {
        listEl.innerHTML = `<li class="subo-dropdown-empty">No Pinoy dishes matched "${query}".</li>`;
        return;
      }

      matches.forEach(function (dish) {
        const li = document.createElement("li");
        // Calls highlightMatch() and getInfoPageLink() for each result card
        const highlightedTitle = highlightMatch(dish.name, query);
        const link = getInfoPageLink(dish.id);

        li.innerHTML = `
          <a href="${link}" class="subo-dropdown-item">
            <img src="${dish.image}" alt="${dish.name}" class="subo-dropdown-thumb" />
            <div class="subo-dropdown-info">
              <h4 class="subo-dropdown-title">${highlightedTitle}</h4>
              <div class="subo-dropdown-badges">
                <span class="subo-badge-cat">${dish.category}</span>
                <span class="subo-badge-meta">🍲 ${dish.difficulty}</span>
                <span class="subo-badge-meta">🕓 ${dish.time}</span>
              </div>
            </div>
            <span class="subo-dropdown-arrow">→</span>
          </a>
        `;

        listEl.appendChild(li);
      });
    }

    // Opens dropdown and calls renderDropdown() on focus
    searchInput.addEventListener("focus", function () {
      renderDropdown();
      dropdown.classList.add("open");
    });

    // Captures typing events before page scripts and calls renderDropdown()
    searchInput.addEventListener(
      "input",
      function (e) {
        e.stopImmediatePropagation();
        renderDropdown();
        dropdown.classList.add("open");
      },
      true
    );

    // Updates active category filter and calls renderDropdown()
    pillBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        pillBtns.forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");
        activeFilter = btn.dataset.filter;
        renderDropdown();
      });
    });

    // Toggles cooking-time sort order and calls renderDropdown()
    sortBtn.addEventListener("click", function () {
      sortByQuickest = !sortByQuickest;
      sortBtn.textContent = sortByQuickest ? "Quickest ↑" : "Best Match ↓";
      renderDropdown();
    });

    // Closes dropdown when clicking outside .search-bar
    document.addEventListener("click", function (e) {
      if (!searchBarBox.contains(e.target)) {
        dropdown.classList.remove("open");
      }
    });
  }

  // Initializes widget once the DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSearchWidget);
  } else {
    initSearchWidget();
  }
})();