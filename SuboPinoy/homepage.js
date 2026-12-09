document.addEventListener('DOMContentLoaded', () => {
  const recipeGrid = document.getElementById('recipeGrid');
  const filterButtons = document.querySelectorAll('.category-btn[data-category]');
  let activeCategory = 'all';

  // Combine built-in RECIPES_DATA with custom dishes from localStorage
  function getAllDishes() {
    const builtIn = typeof RECIPES_DATA !== 'undefined' ? Object.values(RECIPES_DATA) : [];
    const custom = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
    return [...custom, ...builtIn];
  }

  // Render dish cards in the main grid filtered by category or favorites
  function renderDishes() {
    if (!recipeGrid) return;
    const allDishes = getAllDishes();
    const favorites = JSON.parse(localStorage.getItem('suboFavorites')) || [];

    const filtered = allDishes.filter((dish) => {
      if (activeCategory === 'all') return true;
      if (activeCategory === 'favorites') return favorites.includes(dish.id);
      return dish.category && dish.category.toLowerCase() === activeCategory;
    });

    recipeGrid.innerHTML = '';

    if (filtered.length === 0) {
      recipeGrid.innerHTML =
        '<p class="empty-grid-msg" style="grid-column:1/-1;text-align:center;color:#f4f1ee;padding:30px;">No dishes found in this category yet.</p>';
      return;
    }

    filtered.forEach((dish) => {
      const isFav = favorites.includes(dish.id);
      const card = document.createElement('a');
      card.href = `infopage.html?id=${encodeURIComponent(dish.id)}`;
      card.className = 'recipe-card';

      card.innerHTML = `
        <div class="card-img-wrap">
          <img src="${dish.image}" alt="${dish.name}" class="card-img" />
          ${isFav ? '<span class="fav-badge">♥</span>' : ''}
        </div>
        <div class="card-body">
          <h3 class="card-title"></h3>
          <div class="card-meta">
            <span>🍲 ${dish.difficulty}</span>
            <span>🕓 ${dish.time}</span>
          </div>
        </div>
      `;
      card.querySelector('.card-title').textContent = dish.name;
      recipeGrid.appendChild(card);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category.toLowerCase();
      renderDishes();
    });
  });

  renderDishes();
});