document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const currentRecipeId = params.get('id') || params.get('dish') || 'chicken-adobo';
  const selectedVersionId = params.get('version') || 'original';

  // Load dish from built-in RECIPES_DATA or user-created suboCustomDishes
  const userDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
  const customDish = userDishes.find((d) => d.id === currentRecipeId);
  const builtInRecipes = typeof RECIPES_DATA !== 'undefined' ? RECIPES_DATA : {};
  const baseDish =
    builtInRecipes[currentRecipeId] ||
    customDish ||
    builtInRecipes['chicken-adobo'];

  if (!baseDish) return;

  // Strip leading bullet symbols from ingredient strings
  function cleanBulletText(text) {
    return String(text || '').replace(/^[\s•·▪▫◦‣⁃\-*]+/, '').trim();
  }

  // Link "+ Add own recipe" to the current dish
  const addOwnRecipeLink =
    document.getElementById('addOwnRecipeLink') || document.querySelector('.add-recipe-btn');
  if (addOwnRecipeLink) {
    addOwnRecipeLink.href = `ownRecipe.html?dish=${encodeURIComponent(baseDish.id)}`;
  }

  // Show Edit & Delete controls for user-created dishes
  const metaList = document.querySelector('.meta-list');
  if (customDish && metaList) {
    const dishActions = document.createElement('div');
    dishActions.style.cssText = 'display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;';

    const editDishLink = document.createElement('a');
    editDishLink.href = `ownDish.html?edit=${encodeURIComponent(baseDish.id)}`;
    editDishLink.textContent = 'Edit Dish';
    editDishLink.style.cssText =
      'padding:5px 12px;border-radius:999px;background:#ece5de;color:#1a1a1a;font-size:12px;font-weight:700;text-decoration:none;';

    const deleteDishBtn = document.createElement('button');
    deleteDishBtn.type = 'button';
    deleteDishBtn.textContent = 'Delete Dish';
    deleteDishBtn.style.cssText =
      'padding:5px 12px;border-radius:999px;border:none;background:#1a1a1a;color:#fff;font-size:12px;font-weight:700;cursor:pointer;';

    deleteDishBtn.addEventListener('click', () => {
      if (!confirm(`Delete "${baseDish.name}" from Subo Pinoy?`)) return;

      const updatedDishes = userDishes.filter((d) => d.id !== baseDish.id);
      localStorage.setItem('suboCustomDishes', JSON.stringify(updatedDishes));

      const updatedFavs = (JSON.parse(localStorage.getItem('suboFavorites')) || []).filter(
        (id) => id !== baseDish.id
      );
      localStorage.setItem('suboFavorites', JSON.stringify(updatedFavs));

      const updatedVersions = (JSON.parse(localStorage.getItem('suboCustomVersions')) || []).filter(
        (v) => v.dishId !== baseDish.id
      );
      localStorage.setItem('suboCustomVersions', JSON.stringify(updatedVersions));

      localStorage.removeItem(`suboComments_${baseDish.id}`);
      window.location.href = 'homepage.html';
    });

    dishActions.appendChild(editDishLink);
    dishActions.appendChild(deleteDishBtn);
    metaList.appendChild(dishActions);
  }

  // Handle favorite toggle button
  const favBtn = document.getElementById('favBtn');
  if (favBtn) {
    const getFavorites = () => JSON.parse(localStorage.getItem('suboFavorites')) || [];
    const saveFavorites = (list) => localStorage.setItem('suboFavorites', JSON.stringify(list));

    function updateHeartUI() {
      const isFav = getFavorites().includes(baseDish.id);
      favBtn.innerHTML = isFav ? '♥' : '♡';
      favBtn.style.color = isFav ? '#e02828' : '#1a1a1a';
    }

    favBtn.addEventListener('click', () => {
      let favorites = getFavorites();
      favorites = favorites.includes(baseDish.id)
        ? favorites.filter((id) => id !== baseDish.id)
        : [...favorites, baseDish.id];
      saveFavorites(favorites);
      updateHeartUI();
    });

    updateHeartUI();
  }

  // Render original dish and community recipe versions
  const choicesContainer = document.getElementById('versionChoicesList');
  const titleEl = document.querySelector('.dish-title');
  const photoEl = document.querySelector('.dish-photo');
  const metaItems = document.querySelectorAll('.meta-item');
  const ingredientsEl = document.querySelector('.ingredients-list');
  const stepsGridEl = document.querySelector('.steps-grid');

  const allSavedVersions = JSON.parse(localStorage.getItem('suboCustomVersions')) || [];
  const dishVariations = allSavedVersions.filter((v) => v.dishId === baseDish.id);

  const originalVersion = {
    id: 'original',
    name: baseDish.name,
    author: baseDish.author || 'Subo Pinoy Original',
    difficulty: baseDish.difficulty,
    time: baseDish.time,
    image: baseDish.image,
    ingredients: baseDish.ingredients,
    steps: baseDish.steps,
    isStructuredSteps: true
  };

  const allVersions = [originalVersion, ...dishVariations];

  function renderVersionManageControls(version) {
    const existingBar = document.getElementById('versionManageBar');
    if (existingBar) existingBar.remove();
    if (!choicesContainer || version.id === 'original') return;

    const manageBar = document.createElement('div');
    manageBar.id = 'versionManageBar';
    manageBar.style.cssText = 'display:flex;gap:8px;margin-top:8px;';

    const editVerLink = document.createElement('a');
    editVerLink.href = `ownRecipe.html?dish=${encodeURIComponent(baseDish.id)}&editVersion=${encodeURIComponent(version.id)}`;
    editVerLink.textContent = 'Edit Version';
    editVerLink.style.cssText =
      'padding:5px 12px;border-radius:999px;background:#ece5de;color:#1a1a1a;font-size:12px;font-weight:700;text-decoration:none;';

    const delVerBtn = document.createElement('button');
    delVerBtn.type = 'button';
    delVerBtn.textContent = 'Delete Version';
    delVerBtn.style.cssText =
      'padding:5px 12px;border-radius:999px;border:none;background:#1a1a1a;color:#fff;font-size:12px;font-weight:700;cursor:pointer;';

    delVerBtn.addEventListener('click', () => {
      if (!confirm(`Delete "${version.name}"?`)) return;
      const latestVersions = JSON.parse(localStorage.getItem('suboCustomVersions')) || [];
      const remaining = latestVersions.filter((v) => v.id !== version.id);
      localStorage.setItem('suboCustomVersions', JSON.stringify(remaining));
      window.location.href = `infopage.html?id=${encodeURIComponent(baseDish.id)}`;
    });

    manageBar.appendChild(editVerLink);
    manageBar.appendChild(delVerBtn);
    choicesContainer.parentElement.appendChild(manageBar);
  }

  function displayRecipeVersion(version, activeBtn) {
    document.title = `Subo Pinoy - ${version.name}`;
    if (titleEl) titleEl.textContent = version.name;
    if (photoEl && version.image) {
      photoEl.src = version.image;
      photoEl.alt = version.name;
    }
    if (metaItems[0]) metaItems[0].innerHTML = `<span class="meta-icon">🍲</span> ${version.difficulty}`;
    if (metaItems[1]) metaItems[1].innerHTML = `<span class="meta-icon">🕓</span> ${version.time}`;

    if (ingredientsEl) {
      ingredientsEl.innerHTML = '';
      version.ingredients.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = cleanBulletText(item);
        ingredientsEl.appendChild(li);
      });
    }

    if (stepsGridEl) {
      stepsGridEl.innerHTML = '';
      version.steps.forEach((step, idx) => {
        const card = document.createElement('div');
        card.className = 'step-card';

        if (version.isStructuredSteps && typeof step === 'object') {
          const h4 = document.createElement('h4');
          h4.textContent = step.title;
          card.appendChild(h4);
          step.paragraphs.forEach((text) => {
            const p = document.createElement('p');
            p.textContent = text;
            card.appendChild(p);
          });
        } else {
          const h4 = document.createElement('h4');
          h4.textContent = `Step ${idx + 1}`;
          const p = document.createElement('p');
          p.textContent = step;
          card.appendChild(h4);
          card.appendChild(p);
        }

        stepsGridEl.appendChild(card);
      });
    }

    document.querySelectorAll('.version-choice-btn').forEach((b) => b.classList.remove('active'));
    if (activeBtn) activeBtn.classList.add('active');
    renderVersionManageControls(version);
  }

  if (choicesContainer) {
    choicesContainer.innerHTML = '';
    allVersions.forEach((version) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'version-choice-btn';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'choice-title';
      titleSpan.textContent = version.name;

      const authorSpan = document.createElement('span');
      authorSpan.className = 'choice-author';
      authorSpan.textContent = `by ${version.author}`;

      btn.appendChild(titleSpan);
      btn.appendChild(authorSpan);
      btn.addEventListener('click', () => displayRecipeVersion(version, btn));
      choicesContainer.appendChild(btn);

      if (version.id === selectedVersionId) {
        displayRecipeVersion(version, btn);
      }
    });

    if (!choicesContainer.querySelector('.version-choice-btn.active') && choicesContainer.firstChild) {
      displayRecipeVersion(originalVersion, choicesContainer.firstChild);
    }
  }

  // Handle guest reviews & comments (Create, Read, Update, Delete)
  const commentForm = document.getElementById('commentForm');
  const commentsList = document.getElementById('commentsList');
  const addReviewBtn = document.getElementById('addReviewBtn');
  const commenterNameInput = document.getElementById('commenterName');
  const starsEl = document.querySelector('.reviews-box .stars');
  const ratingSummaryEl = document.querySelector('.reviews-box .rating-row span:first-child');

  if (commentForm && commentsList) {
    const storageKey = `suboComments_${baseDish.id}`;

    const getComments = () => JSON.parse(localStorage.getItem(storageKey)) || [];
    const saveComments = (list) => localStorage.setItem(storageKey, JSON.stringify(list));

    function updateRatingSummary(comments) {
      if (!starsEl || !ratingSummaryEl) return;

      if (comments.length === 0) {
        starsEl.setAttribute('aria-label', 'No ratings yet');
        starsEl.innerHTML = '☆☆☆☆☆';
        ratingSummaryEl.innerHTML = '<span class="review-count">No reviews yet</span>';
        return;
      }

      const totalStars = comments.reduce((sum, c) => sum + Number(c.rating || 0), 0);
      const avgRating = totalStars / comments.length;
      const roundedStars = Math.round(avgRating);

      starsEl.setAttribute('aria-label', `${avgRating.toFixed(1)} out of 5 stars`);
      starsEl.innerHTML = '★'.repeat(roundedStars) + '☆'.repeat(5 - roundedStars);
      ratingSummaryEl.innerHTML = `<strong>${avgRating.toFixed(1)}</strong> <span class="review-count">(${comments.length})</span>`;
    }

    function renderComments() {
      const comments = getComments();
      updateRatingSummary(comments);
      commentsList.innerHTML = '';

      if (comments.length === 0) {
        commentsList.innerHTML =
          '<p style="color:#666; font-size:14px;">No reviews yet. Be the first to rate and review this dish!</p>';
        return;
      }

      comments.forEach((c, index) => {
        const stars = '★'.repeat(c.rating) + '☆'.repeat(5 - c.rating);
        const card = document.createElement('div');
        card.className = 'comment-card';
        card.innerHTML = `
          <div class="comment-header">
            <span class="comment-author"></span>
            <div class="comment-meta">
              <span class="comment-stars">${stars}</span>
              <span>${c.date}</span>
              <button type="button" class="edit-comment-btn" style="margin-left:10px;background:none;border:none;color:#1e62d0;font-weight:700;cursor:pointer;font-size:12px;">Edit</button>
              <button type="button" class="del-comment-btn" style="margin-left:6px;background:none;border:none;color:#e02828;font-weight:700;cursor:pointer;font-size:12px;">Delete</button>
            </div>
          </div>
          <p class="comment-body"></p>
        `;
        card.querySelector('.comment-author').textContent = c.author;
        card.querySelector('.comment-body').textContent = c.text;

        card.querySelector('.edit-comment-btn').addEventListener('click', () => {
          const list = getComments();
          if (!list[index]) return;

          const updatedText = prompt('Edit your review comment:', list[index].text);
          if (updatedText === null || updatedText.trim() === '') return;

          const updatedRatingInput = prompt(
            'Edit your star rating (1 to 5):',
            String(list[index].rating || 5)
          );
          const parsedRating = parseInt(updatedRatingInput, 10);
          if (parsedRating >= 1 && parsedRating <= 5) {
            list[index].rating = parsedRating;
          }

          list[index].text = updatedText.trim();
          saveComments(list);
          renderComments();
        });

        card.querySelector('.del-comment-btn').addEventListener('click', () => {
          if (!confirm('Delete this review?')) return;
          const list = getComments();
          list.splice(index, 1);
          saveComments(list);
          renderComments();
        });

        commentsList.appendChild(card);
      });
    }

    commentForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const author = commenterNameInput.value.trim() || 'Anonymous';
      const rating = parseInt(document.getElementById('commentRating').value, 10);
      const text = document.getElementById('commentText').value.trim();
      if (!text) return;

      const today = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      const updatedComments = getComments();
      updatedComments.unshift({ author, rating, date: today, text });
      saveComments(updatedComments);

      commentForm.reset();
      renderComments();
    });

    if (addReviewBtn) {
      addReviewBtn.addEventListener('click', () => {
        document.getElementById('commentsSection').scrollIntoView({ behavior: 'smooth' });
        commenterNameInput.focus();
      });
    }

    renderComments();
  }
});