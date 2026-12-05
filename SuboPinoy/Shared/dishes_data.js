const SuboDishes = (function () {
  const defaultDishes = [
    {
      id: "chicken-adobo",
      name: "Chicken Adobo",
      category: "Chicken",
      difficulty: "Easy",
      time: "45 mins",
      minutes: 45,
      image: "https://i.pinimg.com/736x/a5/95/dc/a595dcfe363437bc112efc69ec0c20a6.jpg",
      link: "#home"
    },
    {
      id: "pork-sinigang",
      name: "Pork Sinigang",
      category: "Soup",
      difficulty: "Medium",
      time: "1 hr",
      minutes: 60,
      image: "https://i.pinimg.com/736x/c3/2f/08/c32f0879160b9fdf0ab68262f9df56f3.jpg",
      link: "#home"
    },
    {
      id: "beef-caldereta",
      name: "Beef Caldereta",
      category: "Beef",
      difficulty: "Medium",
      time: "2 hrs",
      minutes: 120,
      image: "https://i.pinimg.com/736x/52/b6/90/52b6902e073598e2816e91f87b75afe0.jpg",
      link: "#home"
    },
    {
      id: "lumpia",
      name: "Lumpia",
      category: "Appetizer",
      difficulty: "Easy",
      time: "30 mins",
      minutes: 30,
      image: "https://i.pinimg.com/736x/c4/25/37/c42537aa3cd6e6650eae15216ac0f8b1.jpg",
      link: "#home"
    },
    {
      id: "pork-menudo",
      name: "Pork Menudo",
      category: "Pork",
      difficulty: "Medium",
      time: "50 mins",
      minutes: 50,
      image: "https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=400",
      link: "#home"
    },
    {
      id: "pork-kare-kare",
      name: "Pork Kare-Kare",
      category: "Pork",
      difficulty: "Hard",
      time: "1 hr",
      minutes: 60,
      image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400",
      link: "#home"
    },
    {
      id: "lechon-kawali",
      name: "Lechon Kawali",
      category: "Pork",
      difficulty: "Medium",
      time: "1 hr 15 mins",
      minutes: 75,
      image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400",
      link: "#home"
    },
    {
      id: "chicken-tinola",
      name: "Chicken Tinola",
      category: "Chicken",
      difficulty: "Easy",
      time: "45 mins",
      minutes: 45,
      image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400",
      link: "#home"
    }
  ];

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

  function getAllDishes() {
    const raw = localStorage.getItem("suboCustomRecipes");
    const custom = raw ? JSON.parse(raw) : [];
    const formattedCustom = custom.map(function (item) {
      return {
        id: item.id || item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: item.name,
        category: item.category || "Filipino",
        difficulty: item.difficulty || "Easy",
        time: item.time || "30 mins",
        minutes: parseMinutes(item.time),
        image: item.image || "https://i.pinimg.com/736x/a5/95/dc/a595dcfe363437bc112efc69ec0c20a6.jpg",
        link: "#home"
      };
    });
    return [...formattedCustom, ...defaultDishes];
  }

  function searchDishes(query = "", category = "All") {
    const cleanQuery = query.trim().toLowerCase();
    return getAllDishes().filter(function (dish) {
      const matchesText = dish.name.toLowerCase().includes(cleanQuery);
      const matchesCategory =
        category === "All" ||
        dish.category.toLowerCase() === category.toLowerCase() ||
        dish.difficulty.toLowerCase() === category.toLowerCase();
      return matchesText && matchesCategory;
    });
  }

  // Zero-Touch Override: Takes over #search-input in compiled script.js without modifying script.js
  function hookCompiledSearch() {
    const searchInput = document.getElementById("search-input");
    const resultsList = document.getElementById("results-list");
    const resultsCount = document.getElementById("results-count");
    const resultsMeta = document.getElementById("results-meta");
    const clearBtn = document.getElementById("clear-btn");
    const sortBtn = document.getElementById("sort-btn");
    const filterPills = document.querySelectorAll(".pill");

    // Only activate if we are inside the compiled page (where #results-list is a <ul>)
    if (!searchInput || !resultsList || resultsList.tagName !== "UL") return;

    let activeCategory = "All";
    let sortByQuickest = false;

    function highlightMatch(text, query) {
      if (!query) return text;
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`(${escaped})`, "gi");
      return text.replace(regex, `<span class="highlight">$1</span>`);
    }

    function renderSyncedResults() {
      const query = searchInput.value.trim();
      let matches = searchDishes(query, activeCategory);

      if (sortByQuickest) {
        matches = matches.slice().sort(function (a, b) {
          return a.minutes - b.minutes;
        });
      }

      if (resultsMeta) resultsMeta.style.display = "flex";
      if (resultsCount) {
        if (query !== "") {
          resultsCount.textContent = `${matches.length} results for "${query}"`;
        } else if (activeCategory === "All") {
          resultsCount.textContent = `${matches.length} results`;
        } else {
          resultsCount.textContent = `${matches.length} results in ${activeCategory}`;
        }
      }

      resultsList.innerHTML = "";

      matches.forEach(function (dish) {
        const card = document.createElement("li");
        card.className = "recipe-card";
        const highlightedName = highlightMatch(dish.name, query);

        card.innerHTML = `
          <img src="${dish.image}" alt="${dish.name}" class="recipe-thumb" />
          <div class="recipe-info">
            <h3 class="recipe-title">${highlightedName}</h3>
            <div class="recipe-tags">
              <span class="tag-category">${dish.category}</span>
              <span class="tag-difficulty">${dish.difficulty}</span>
            </div>
            <p class="recipe-time">${dish.time}</p>
          </div>
          <a href="${dish.link}" class="arrow-btn" aria-label="View ${dish.name}">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 7H13M13 7L7.5 1.5M13 7L7.5 12.5" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </a>
        `;

        resultsList.appendChild(card);
      });
    }

    // Intercept events in capture phase so script.js's old hardcoded array never overwrites our list
    searchInput.addEventListener("input", function (e) {
      e.stopImmediatePropagation();
      renderSyncedResults();
    }, true);

    if (clearBtn) {
      clearBtn.addEventListener("click", function (e) {
        e.stopImmediatePropagation();
        searchInput.value = "";
        renderSyncedResults();
        searchInput.focus();
      }, true);
    }

    if (sortBtn) {
      sortBtn.addEventListener("click", function (e) {
        e.stopImmediatePropagation();
        sortByQuickest = !sortByQuickest;
        sortBtn.textContent = sortByQuickest ? "Quickest ↑" : "Best Match ↓";
        renderSyncedResults();
      }, true);
    }

    filterPills.forEach(function (pill) {
      pill.addEventListener("click", function (e) {
        e.stopImmediatePropagation();
        filterPills.forEach(function (p) {
          p.classList.remove("active");
        });
        pill.classList.add("active");
        activeCategory = pill.dataset.filter;
        renderSyncedResults();
      }, true);
    });

    // Initial render replacing script.js's initial hardcoded list
    renderSyncedResults();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hookCompiledSearch);
  } else {
    hookCompiledSearch();
  }

  return {
    getAllDishes,
    searchDishes
  };
})();