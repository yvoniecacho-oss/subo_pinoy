// Universal Adaptive Search Widget for Subo Pinoy
document.addEventListener('DOMContentLoaded', () => {
  // Classify each dish across all matching categories using title & ingredient keywords
  function classifyDish(dish) {
    const tags = [];
    const title = (dish.name || '').toLowerCase();
    const ingredients = Array.isArray(dish.ingredients)
      ? dish.ingredients.join(' ').toLowerCase()
      : '';

    if (dish.category && dish.category !== 'auto') {
      tags.push(dish.category.toLowerCase());
    }

    if (
      title.includes('chicken') ||
      title.includes('manok') ||
      title.includes('inasal') ||
      title.includes('tinola') ||
      ingredients.includes('chicken')
    ) {
      if (!tags.includes('chicken')) tags.push('chicken');
    }

    if (
      title.includes('pork') ||
      title.includes('baboy') ||
      title.includes('lechon') ||
      title.includes('sisig') ||
      title.includes('bagnet') ||
      title.includes('liempo') ||
      ingredients.includes('pork')
    ) {
      if (!tags.includes('pork')) tags.push('pork');
    }

    if (
      title.includes('beef') ||
      title.includes('baka') ||
      title.includes('bulalo') ||
      title.includes('kare-kare') ||
      title.includes('tapa') ||
      title.includes('caldereta') ||
      ingredients.includes('beef')
    ) {
      if (!tags.includes('beef')) tags.push('beef');
    }

    if (
      title.includes('soup') ||
      title.includes('sinigang') ||
      title.includes('tinola') ||
      title.includes('nilaga') ||
      title.includes('bulalo') ||
      title.includes('sabaw') ||
      title.includes('mami') ||
      title.includes('batchoy')
    ) {
      if (!tags.includes('soup')) tags.push('soup');
    }

    if (
      title.includes('appetizer') ||
      title.includes('lumpia') ||
      title.includes('pulutan') ||
      title.includes('chicharon') ||
      title.includes('ukoy') ||
      title.includes('kwek') ||
      title.includes('dessert') ||
      title.includes('halo-halo')
    ) {
      if (!tags.includes('appetizer')) tags.push('appetizer');
    }

    if (tags.length === 0) {
      tags.push('filipino');
    }

    return tags;
  }

  // Load and classify all built-in and custom dishes
  function getUnifiedDishes() {
    const builtIn = typeof RECIPES_DATA !== 'undefined' ? Object.values(RECIPES_DATA) : [];
    const custom = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
    return [...custom, ...builtIn].map((dish) => ({
      ...dish,
      detectedCategories: classifyDish(dish)
    }));
  }

  // Highlight matched search text using string slicing
  function highlightMatch(text, query) {
    if (!query) return text;
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const matchIndex = lowerText.indexOf(lowerQuery);
    if (matchIndex === -1) return text;

    const before = text.slice(0, matchIndex);
    const match = text.slice(matchIndex, matchIndex + query.length);
    const after = text.slice(matchIndex + query.length);
    return `${before}<span class="sp-highlight">${match}</span>${after}`;
  }

  // Locate existing search input or inject one at the top of .page-wrapper
  let searchInput =
    document.getElementById('recipeSearch') ||
    document.getElementById('searchInput');

  if (!searchInput) {
    const pageWrapper = document.querySelector('.page-wrapper');
    if (pageWrapper && pageWrapper.firstElementChild) {
      const injectedBar = document.createElement('div');
      injectedBar.className = 'search-bar';
      injectedBar.style.cssText =
        'max-width:560px;margin:0 auto 22px auto;display:flex;align-items:center;gap:10px;background:#efefef;border-radius:999px;padding:11px 20px;';
      injectedBar.innerHTML = `
        <span class="search-icon">🔍</span>
        <input type="text" id="recipeSearch" placeholder="Search for a Pinoy recipe..." autocomplete="off" style="border:none;background:transparent;outline:none;width:100%;font-size:14px;" />
      `;
      pageWrapper.insertBefore(injectedBar, pageWrapper.firstElementChild);
      searchInput = document.getElementById('recipeSearch');
    }
  }

  if (!searchInput) return;

  const anchorContainer = searchInput.closest('.search-bar') || searchInput.parentElement;
  anchorContainer.classList.add('sp-search-anchor');
  if (anchorContainer.querySelector('.sp-search-dropdown')) return;

  const dropdown = document.createElement('div');
  dropdown.className = 'sp-search-dropdown';
  anchorContainer.appendChild(dropdown);

  let activeFilter = 'all';
  const categories = ['all', 'chicken', 'pork', 'beef', 'soup', 'appetizer'];

  // Render filter pills on focus, and expand dish cards once typing or filtering
  function renderDropdown() {
    const rawQuery = searchInput.value.trim();
    const query = rawQuery.toLowerCase();
    const allDishes = getUnifiedDishes();
    const shouldShowDishes = query.length > 0 || activeFilter !== 'all';

    const chipsHtml = categories
      .map(
        (cat) =>
          `<button type="button" class="sp-filter-chip ${
            activeFilter === cat ? 'active' : ''
          }" data-cat="${cat}">${cat.toUpperCase()}</button>`
      )
      .join('');

    if (!shouldShowDishes) {
      dropdown.classList.remove('has-results');
      dropdown.innerHTML = `
        <div class="sp-dropdown-header">
          <div class="sp-filter-row">${chipsHtml}</div>
          <span class="sp-count-label">Type or pick a category</span>
        </div>
      `;
    } else {
      const matches = allDishes.filter((dish) => {
        const nameMatch = dish.name.toLowerCase().includes(query);
        const ingredientMatch =
          Array.isArray(dish.ingredients) &&
          dish.ingredients.some((ing) => ing.toLowerCase().includes(query));
        const matchesText = query === '' || nameMatch || ingredientMatch;
        const matchesCategory =
          activeFilter === 'all' || dish.detectedCategories.includes(activeFilter);

        return matchesText && matchesCategory;
      });

      const listHtml =
        matches.length === 0
          ? `<li class="sp-empty-msg">No matching Pinoy recipes found.</li>`
          : matches
              .map((dish) => {
                const href = `infopage.html?id=${encodeURIComponent(dish.id)}`;
                const categoryBadges = dish.detectedCategories
                  .map((cat) => `<span class="sp-badge-cat">${cat}</span>`)
                  .join('');

                return `
                  <li>
                    <a href="${href}" class="sp-result-item">
                      <img src="${dish.image}" alt="${dish.name}" class="sp-result-thumb" />
                      <div class="sp-result-info">
                        <div class="sp-result-title">${highlightMatch(dish.name, rawQuery)}</div>
                        <div class="sp-result-badges">
                          ${categoryBadges}
                          <span class="sp-badge-diff">🍲 ${dish.difficulty || 'Easy'}</span>
                          <span class="sp-badge-time">🕓 ${dish.time || '45 mins'}</span>
                        </div>
                      </div>
                      <span class="sp-go-circle">→</span>
                    </a>
                  </li>
                `;
              })
              .join('');

      dropdown.classList.add('has-results');
      dropdown.innerHTML = `
        <div class="sp-dropdown-header">
          <div class="sp-filter-row">${chipsHtml}</div>
          <span class="sp-count-label">${matches.length} ${
        matches.length === 1 ? 'dish' : 'dishes'
      }</span>
        </div>
        <ul class="sp-results-stack">${listHtml}</ul>
      `;
    }

    dropdown.querySelectorAll('.sp-filter-chip').forEach((chip) => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        activeFilter = chip.dataset.cat;
        renderDropdown();
        searchInput.focus();
      });
    });
  }

  searchInput.addEventListener('focus', () => {
    renderDropdown();
    dropdown.classList.add('open');
  });

  searchInput.addEventListener('input', () => {
    renderDropdown();
    dropdown.classList.add('open');
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const firstResult = dropdown.querySelector('.sp-result-item');
      if (firstResult) {
        e.preventDefault();
        window.location.href = firstResult.getAttribute('href');
      }
    } else if (e.key === 'Escape') {
      dropdown.classList.remove('open');
    }
  });

  document.addEventListener('click', (e) => {
    if (!anchorContainer.contains(e.target)) {
      dropdown.classList.remove('open');
    }
  });
});