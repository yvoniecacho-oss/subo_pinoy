// Profile Page UI controller — delegates all data CRUD to SuboUserStore
(function () {
  let activeTab = "favorites";
  let editingRecipeId = null;
  let editingReviewId = null;
  let authMode = "login";

  const authView = document.getElementById("auth-view");
  const dashboardView = document.getElementById("dashboard-view");
  const tabContent = document.getElementById("tab-content");
  const tabButtons = document.querySelectorAll(".profile-tabs .pill-tab");

  // Generates a clean Facebook-style empty user silhouette SVG data URI as a fallback
  function getSilhouetteSvg() {
    return "data:image/svg+xml;utf8," + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#b0a295" width="100%" height="100%">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
      </svg>
    `);
  }

  // Updates header identity fields and 3-metric capsule stats
  function renderHeaderAndStats() {
    const user = SuboUserStore.getUser();
    const creations = SuboUserStore.getCustomRecipes();

    document.getElementById("display-name").textContent = user.name;
    document.getElementById("display-email").textContent = user.email;
    document.getElementById("display-role").textContent = user.role;
    
    const avatarEl = document.getElementById("display-avatar");
    avatarEl.src = user.avatar && user.avatar.trim() !== "" ? user.avatar : getSilhouetteSvg();

    document.getElementById("stat-favorites").textContent = user.favorites.length;
    document.getElementById("stat-creations").textContent = creations.length;

    if (user.reviews.length > 0) {
      const sum = user.reviews.reduce((acc, r) => acc + Number(r.rating), 0);
      const avg = (sum / user.reviews.length).toFixed(1);
      document.getElementById("stat-rating").innerHTML = `${avg} ★`;
    } else {
      document.getElementById("stat-rating").innerHTML = `4.8 ★`;
    }
  }

  function syncAuthVisibility() {
    const user = SuboUserStore.getUser();
    if (user.isLoggedIn) {
      authView.classList.add("hidden");
      dashboardView.classList.remove("hidden");
      renderHeaderAndStats();
      renderActiveTab();
    } else {
      dashboardView.classList.add("hidden");
      authView.classList.remove("hidden");
    }
  }

  function switchTab(tabName) {
    activeTab = tabName;
    editingRecipeId = null;
    editingReviewId = null;

    tabButtons.forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    renderActiveTab();
  }

  function renderActiveTab() {
    if (activeTab === "favorites") renderFavoritesTab();
    if (activeTab === "creations") renderCreationsTab();
    if (activeTab === "reviews") renderReviewsTab();
    if (activeTab === "settings") renderSettingsTab();
  }

  // =========================================================
  // TAB 1: FAVORITES (With Category Badges in Picker)
  // =========================================================
  function renderFavoritesTab() {
    const user = SuboUserStore.getUser();
    const allAvailable = [
      ...SuboUserStore.getCustomRecipes(),
      ...SuboUserStore.getCatalogDishes()
    ];

    const optionsHtml = allAvailable
      .map((dish) => `<option value="${dish.id}">[${(dish.category || "Filipino").toUpperCase()}] ${dish.name}</option>`)
      .join("");

    tabContent.innerHTML = `
      <div class="section-header-row">
        <h2 class="section-heading">My Favorite Recipes</h2>
        <div class="quick-add-bar">
          <select id="fav-picker" class="quick-select">${optionsHtml}</select>
          <button type="button" class="primary-red-btn" id="add-fav-btn">+ Bookmark</button>
        </div>
      </div>
      <div class="cards-grid" id="favorites-grid"></div>
    `;

    const grid = document.getElementById("favorites-grid");

    if (user.favorites.length === 0) {
      grid.innerHTML = `<div class="empty-banner">No favorite recipes saved yet. Pick a dish above to bookmark it!</div>`;
    } else {
      user.favorites.forEach(function (dish) {
        const card = document.createElement("article");
        card.className = "dish-card";
        card.innerHTML = `
          <div class="dish-card-img-wrap">
            <img src="${dish.image}" alt="${dish.name}" class="dish-card-img" />
            <span class="dish-cat-badge">${dish.category || "Filipino"}</span>
            <button type="button" class="card-delete-btn" title="Remove from Favorites">×</button>
          </div>
          <h3 class="dish-card-title">${dish.name}</h3>
          <div class="dish-card-meta">
            <span>★ ${dish.rating || "4.8"}</span>
            <span>🕓 ${dish.time || "45 mins"}</span>
          </div>
          <div class="dish-card-actions">
            <a href="../Infopage/info_page.html?id=${encodeURIComponent(dish.id)}" class="view-recipe-pill">
              <span>View Recipe</span>
              <span class="mini-arrow">↗</span>
            </a>
          </div>
        `;

        card.querySelector(".card-delete-btn").addEventListener("click", function () {
          SuboUserStore.removeFavorite(dish.id);
          renderHeaderAndStats();
          renderFavoritesTab();
        });

        grid.appendChild(card);
      });
    }

    document.getElementById("add-fav-btn").addEventListener("click", function () {
      const selectedId = document.getElementById("fav-picker").value;
      const chosen = allAvailable.find((d) => d.id === selectedId);
      if (chosen && SuboUserStore.addFavorite(chosen)) {
        renderHeaderAndStats();
        renderFavoritesTab();
      }
    });
  }

  // =========================================================
  // TAB 2: CREATIONS (Redesigned Split-Pane Modern Card Layout)
  // =========================================================
  function renderCreationsTab() {
    const creations = SuboUserStore.getCustomRecipes();
    const editingItem = editingRecipeId
      ? creations.find((r) => r.id === editingRecipeId)
      : null;

    tabContent.innerHTML = `
      <div class="section-header-row">
        <h2 class="section-heading">My Created Recipes</h2>
      </div>

      <div class="panel-container-modern">
        <!-- Left Column: Publishing Card Form -->
        <div class="publish-card-box">
          <h3 class="publish-card-title">${editingItem ? "✏️ Edit Recipe" : "🍳 Publish New Recipe"}</h3>
          <form id="creation-form" class="crud-form-vertical">
            <div class="form-group">
              <label for="recipe-name">Dish Name</label>
              <input type="text" id="recipe-name" placeholder="e.g. Chicken Adobo sa Gata" value="${editingItem ? editingItem.name : ""}" required />
            </div>

            <div class="form-group">
              <label for="recipe-category">Category</label>
              <select id="recipe-category">
                <option value="chicken" ${editingItem && editingItem.category === "chicken" ? "selected" : ""}>Chicken</option>
                <option value="pork" ${editingItem && editingItem.category === "pork" ? "selected" : ""}>Pork</option>
                <option value="beef" ${editingItem && editingItem.category === "beef" ? "selected" : ""}>Beef</option>
                <option value="soup" ${editingItem && editingItem.category === "soup" ? "selected" : ""}>Soup</option>
                <option value="appetizer" ${editingItem && editingItem.category === "appetizer" ? "selected" : ""}>Appetizer</option>
              </select>
            </div>

            <div class="form-group">
              <label for="recipe-difficulty">Difficulty</label>
              <select id="recipe-difficulty">
                <option value="Easy" ${editingItem && editingItem.difficulty === "Easy" ? "selected" : ""}>Easy</option>
                <option value="Medium" ${editingItem && editingItem.difficulty === "Medium" ? "selected" : ""}>Medium</option>
                <option value="Hard" ${editingItem && editingItem.difficulty === "Hard" ? "selected" : ""}>Hard</option>
              </select>
            </div>

            <div class="form-group">
              <label for="recipe-time">Cooking Time</label>
              <input type="text" id="recipe-time" placeholder="e.g. 45 mins" value="${editingItem ? editingItem.time : ""}" required />
            </div>

            <div class="form-group">
              <label for="recipe-image">Dish Photo URL</label>
              <input type="url" id="recipe-image" placeholder="https://..." value="${editingItem ? editingItem.image : "https://i.pinimg.com/736x/a5/95/dc/a595dcfe363437bc112efc69ec0c20a6.jpg"}" required />
            </div>

            <div class="form-group">
              <label for="recipe-ingredients">Ingredients (one per line)</label>
              <textarea id="recipe-ingredients" rows="3" placeholder="1 kg chicken
1/2 cup soy sauce">${editingItem && editingItem.ingredients ? editingItem.ingredients.join("\n") : ""}</textarea>
            </div>

            <div class="form-btn-row">
              ${editingItem ? `<button type="button" class="secondary-btn" id="cancel-edit-recipe">Cancel</button>` : ""}
              <button type="submit" class="primary-red-btn" style="flex:1;">${editingItem ? "Update Dish" : "Publish Dish"}</button>
            </div>
          </form>
        </div>

        <!-- Right Column: Grid of Published Creations -->
        <div>
          <div class="cards-grid" id="creations-grid" style="grid-template-columns: repeat(2, 1fr);"></div>
        </div>
      </div>
    `;

    const grid = document.getElementById("creations-grid");

    if (creations.length === 0) {
      grid.innerHTML = `<div class="empty-banner" style="grid-column: span 2;">You haven't created any recipes yet. Use the form on the left to publish your first dish!</div>`;
    } else {
      creations.forEach(function (dish) {
        const card = document.createElement("article");
        card.className = "dish-card";
        card.innerHTML = `
          <div class="dish-card-img-wrap">
            <img src="${dish.image}" alt="${dish.name}" class="dish-card-img" />
            <span class="dish-cat-badge">${dish.category}</span>
            <button type="button" class="card-delete-btn" title="Delete Recipe">×</button>
          </div>
          <h3 class="dish-card-title">${dish.name}</h3>
          <div class="dish-card-meta">
            <span>🍲 ${dish.difficulty}</span>
            <span>🕓 ${dish.time}</span>
          </div>
          <div class="dish-card-actions">
            <a href="../Infopage/info_page.html?id=${encodeURIComponent(dish.id)}" class="view-recipe-pill">
              <span>View</span>
              <span class="mini-arrow">↗</span>
            </a>
            <button type="button" class="edit-mini-btn">Edit</button>
          </div>
        `;

        card.querySelector(".edit-mini-btn").addEventListener("click", function () {
          editingRecipeId = dish.id;
          renderCreationsTab();
        });

        card.querySelector(".card-delete-btn").addEventListener("click", function () {
          SuboUserStore.deleteRecipe(dish.id);
          renderHeaderAndStats();
          renderCreationsTab();
        });

        grid.appendChild(card);
      });
    }

    if (editingItem) {
      document.getElementById("cancel-edit-recipe").addEventListener("click", function () {
        editingRecipeId = null;
        renderCreationsTab();
      });
    }

    document.getElementById("creation-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const payload = {
        name: document.getElementById("recipe-name").value.trim(),
        category: document.getElementById("recipe-category").value,
        difficulty: document.getElementById("recipe-difficulty").value,
        time: document.getElementById("recipe-time").value.trim(),
        image: document.getElementById("recipe-image").value.trim(),
        ingredients: document
          .getElementById("recipe-ingredients")
          .value.split("\n")
          .map((line) => line.trim())
          .filter((line) => line !== "")
      };

      if (editingRecipeId) {
        SuboUserStore.updateRecipe(editingRecipeId, payload);
        editingRecipeId = null;
      } else {
        SuboUserStore.createRecipe(payload);
      }

      renderHeaderAndStats();
      renderCreationsTab();
    });
  }

  // =========================================================
  // TAB 3: REVIEWS (Split: My Reviews vs. Reviews of Others to Your Dishes)
  // =========================================================
  function renderReviewsTab() {
    const user = SuboUserStore.getUser();
    const editingRev = editingReviewId
      ? user.reviews.find((r) => r.id === editingReviewId)
      : null;

    tabContent.innerHTML = `
      <div class="section-header-row">
        <h2 class="section-heading">Dish Reviews & Community Feedback</h2>
      </div>

      <div class="reviews-container-split">
        <!-- Section 1: My Reviews of Dishes -->
        <div>
          <h3 class="reviews-subsection-title">📝 My Reviews & Cooking Notes</h3>
          <div class="publish-card-box" style="margin-bottom: 14px;">
            <form id="review-form" class="crud-form-vertical">
              <div class="form-group">
                <label for="rev-dish">Dish Name</label>
                <input type="text" id="rev-dish" placeholder="e.g. Pork Sinigang" value="${editingRev ? editingRev.dishName : ""}" required />
              </div>
              <div class="form-group">
                <label for="rev-rating">Rating (1 to 5 Stars)</label>
                <select id="rev-rating">
                  <option value="5" ${editingRev && Number(editingRev.rating) === 5 ? "selected" : ""}>5 Stars - Sarap!</option>
                  <option value="4" ${editingRev && Number(editingRev.rating) === 4 ? "selected" : ""}>4 Stars - Great</option>
                  <option value="3" ${editingRev && Number(editingRev.rating) === 3 ? "selected" : ""}>3 Stars - Good</option>
                  <option value="2" ${editingRev && Number(editingRev.rating) === 2 ? "selected" : ""}>2 Stars - Fair</option>
                  <option value="1" ${editingRev && Number(editingRev.rating) === 1 ? "selected" : ""}>1 Star</option>
                </select>
              </div>
              <div class="form-group">
                <label for="rev-comment">Your Cooking Note</label>
                <textarea id="rev-comment" rows="2" placeholder="Share how the dish turned out..." required>${editingRev ? editingRev.comment : ""}</textarea>
              </div>
              <div class="form-btn-row">
                ${editingRev ? `<button type="button" class="secondary-btn" id="cancel-edit-rev">Cancel</button>` : ""}
                <button type="submit" class="primary-red-btn" style="flex:1;">${editingRev ? "Update Review" : "Post Review"}</button>
              </div>
            </form>
          </div>

          <div class="reviews-stack" id="my-reviews-list"></div>
        </div>

        <!-- Section 2: Reviews of Other Users to Your Dishes -->
        <div>
          <h3 class="reviews-subsection-title">💬 Community Feedback on My Dishes</h3>
          <div class="reviews-stack" id="received-reviews-list"></div>
        </div>
      </div>
    `;

    // Render My Reviews
    const myList = document.getElementById("my-reviews-list");
    if (user.reviews.length === 0) {
      myList.innerHTML = `<div class="empty-banner">No reviews posted yet. Write your first dish review above!</div>`;
    } else {
      user.reviews.forEach(function (rev) {
        const item = document.createElement("div");
        item.className = "review-item-card";
        const stars = "★".repeat(Number(rev.rating));

        item.innerHTML = `
          <div>
            <h4 class="review-dish-name">${rev.dishName}</h4>
            <div class="review-stars">${stars} (${rev.rating}/5)</div>
            <p class="review-body-text">${rev.comment}</p>
          </div>
          <div class="review-controls">
            <button type="button" class="edit-mini-btn">Edit</button>
            <button type="button" class="secondary-btn">Delete</button>
          </div>
        `;

        item.querySelector(".edit-mini-btn").addEventListener("click", function () {
          editingReviewId = rev.id;
          renderReviewsTab();
        });

        item.querySelector(".secondary-btn").addEventListener("click", function () {
          SuboUserStore.deleteReview(rev.id);
          renderHeaderAndStats();
          renderReviewsTab();
        });

        myList.appendChild(item);
      });
    }

    // Render Received Reviews from other users
    const receivedList = document.getElementById("received-reviews-list");
    const receivedReviews = user.receivedReviews || [];
    if (receivedReviews.length === 0) {
      receivedList.innerHTML = `<div class="empty-banner">No feedback from other users yet. Publish more recipes to get reviews!</div>`;
    } else {
      receivedReviews.forEach(function (rec) {
        const item = document.createElement("div");
        item.className = "review-item-card received";
        const stars = "★".repeat(Number(rec.rating));

        item.innerHTML = `
          <div>
            <h4 class="review-dish-name">${rec.dishName} <span style="font-size:12px; font-weight:normal; color:#666;">by ${rec.author}</span></h4>
            <div class="review-stars">${stars} (${rec.rating}/5)</div>
            <p class="review-body-text">${rec.comment}</p>
          </div>
        `;
        receivedList.appendChild(item);
      });
    }

    if (editingRev) {
      document.getElementById("cancel-edit-rev").addEventListener("click", function () {
        editingReviewId = null;
        renderReviewsTab();
      });
    }

    document.getElementById("review-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const dishName = document.getElementById("rev-dish").value.trim();
      const rating = Number(document.getElementById("rev-rating").value);
      const comment = document.getElementById("rev-comment").value.trim();

      if (editingReviewId) {
        SuboUserStore.updateReview(editingReviewId, { dishName, rating, comment });
        editingReviewId = null;
      } else {
        SuboUserStore.createReview(dishName, rating, comment);
      }

      renderHeaderAndStats();
      renderReviewsTab();
    });
  }

  // =========================================================
  // TAB 4: SETTINGS (Redesigned Profile Card + Clean Form Layout)
  // =========================================================
  function renderSettingsTab() {
    const user = SuboUserStore.getUser();
    const avatarSrc = user.avatar && user.avatar.trim() !== "" ? user.avatar : getSilhouetteSvg();

    tabContent.innerHTML = `
      <div class="section-header-row">
        <h2 class="section-heading">Account Settings</h2>
      </div>

      <div class="settings-grid-layout">
        <div class="settings-profile-card">
          <img src="${avatarSrc}" alt="Avatar Preview" class="settings-avatar-preview" id="preview-avatar" />
          <h3 style="font-size:18px; font-weight:800; color:#222; margin-bottom:4px;">${user.name}</h3>
          <p style="font-size:13px; color:#666; margin-bottom:16px;">${user.email}</p>
          <button type="button" class="secondary-btn" id="logout-btn" style="width:100%; background-color:#fce8e8; color:#c91d1d;">Log Out</button>
        </div>

        <div class="settings-form-card">
          <form id="settings-form" class="crud-form-vertical">
            <div class="form-group">
              <label for="set-name">Display Name</label>
              <input type="text" id="set-name" value="${user.name}" required />
            </div>

            <div class="form-group">
              <label for="set-email">Email Address</label>
              <input type="email" id="set-email" value="${user.email}" required />
            </div>

            <div class="form-group">
              <label for="set-role">Culinary Badge Title</label>
              <input type="text" id="set-role" value="${user.role}" required />
            </div>

            <div class="form-group">
              <label for="set-password">Account Password</label>
              <input type="password" id="set-password" value="${user.password}" required />
            </div>

            <div class="form-group">
              <label for="set-avatar">Profile Avatar Image URL (leave blank for silhouette)</label>
              <input type="url" id="set-avatar" placeholder="https://..." value="${user.avatar || ""}" />
            </div>

            <div class="form-btn-row" style="margin-top:10px;">
              <button type="submit" class="primary-red-btn" style="width:100%;">Save Account Changes</button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById("settings-form").addEventListener("submit", function (e) {
      e.preventDefault();
      SuboUserStore.updateAccount({
        name: document.getElementById("set-name").value.trim(),
        email: document.getElementById("set-email").value.trim(),
        role: document.getElementById("set-role").value.trim(),
        password: document.getElementById("set-password").value,
        avatar: document.getElementById("set-avatar").value.trim()
      });

      renderHeaderAndStats();
      alert("Profile details updated successfully!");
    });

    document.getElementById("logout-btn").addEventListener("click", function () {
      SuboUserStore.updateAccount({ isLoggedIn: false });
      syncAuthVisibility();
    });
  }

  // Guest Auth View
  const tabLoginMode = document.getElementById("tab-login-mode");
  const tabRegisterMode = document.getElementById("tab-register-mode");
  const registerNameGroup = document.getElementById("register-name-group");
  const authHeading = document.getElementById("auth-heading");
  const authSubtext = document.getElementById("auth-subtext");
  const authSubmitBtn = document.getElementById("auth-submit-btn");

  tabLoginMode.addEventListener("click", function () {
    authMode = "login";
    tabLoginMode.classList.add("active");
    tabRegisterMode.classList.remove("active");
    registerNameGroup.classList.add("hidden");
    authHeading.textContent = "Welcome Back, Kusinero!";
    authSubtext.textContent = "Sign in to manage your favorite Pinoy recipes, creations, and reviews.";
    authSubmitBtn.textContent = "Sign In";
  });

  tabRegisterMode.addEventListener("click", function () {
    authMode = "register";
    tabRegisterMode.classList.add("active");
    tabLoginMode.classList.remove("active");
    registerNameGroup.classList.remove("hidden");
    authHeading.textContent = "Create Your Subo Pinoy Account";
    authSubtext.textContent = "Save favorite Filipino dishes and share your own family recipes.";
    authSubmitBtn.textContent = "Create Account";
  });

  document.getElementById("auth-form").addEventListener("submit", function (e) {
    e.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;

    if (authMode === "register") {
      const fullName = document.getElementById("auth-fullname").value.trim() || "Kusinerong Pinoy";
      SuboUserStore.updateAccount({
        name: fullName,
        email: email,
        password: password,
        isLoggedIn: true
      });
    } else {
      SuboUserStore.updateAccount({
        email: email || SuboUserStore.getUser().email,
        isLoggedIn: true
      });
    }

    syncAuthVisibility();
  });

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.dataset.tab);
    });
  });

  window.addEventListener("storage", function () {
    syncAuthVisibility();
  });

  syncAuthVisibility();
})();