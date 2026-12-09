document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('newRecipeForm');
  const categorySelect = document.getElementById('category');
  const params = new URLSearchParams(window.location.search);
  const isNewDish = params.get('mode') === 'new';
  const parentDishId = params.get('dish') || 'chicken-adobo';
  const editVersionId = params.get('editVersion');

  if (!form || !categorySelect) return;

  const heading = document.querySelector('.form-header h2');
  const subtitle = document.querySelector('.form-header .subtitle');
  const backBtn = document.querySelector('.back-btn');
  const cancelBtn = document.querySelector('.cancel-btn');
  const submitBtn = document.querySelector('.submit-btn');

  // Look up the parent dish from built-in recipes or custom dishes
  const userDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
  const builtInRecipes = typeof RECIPES_DATA !== 'undefined' ? RECIPES_DATA : {};
  const parentDish =
    builtInRecipes[parentDishId] ||
    userDishes.find((d) => d.id === parentDishId) ||
    builtInRecipes['chicken-adobo'];

  // Configure Back/Cancel URLs and header text
  if (isNewDish) {
    if (heading) heading.textContent = 'Add a New Pinoy Dish';
    if (subtitle) subtitle.textContent = 'Publish a new Filipino dish to the Subo Pinoy home page.';
    if (backBtn) backBtn.href = 'homepage.html';
    if (cancelBtn) cancelBtn.href = 'homepage.html';
  } else {
    const returnUrl = `infopage.html?id=${encodeURIComponent(parentDishId)}`;
    if (heading) heading.textContent = 'Add Your Recipe Version';
    if (subtitle) subtitle.textContent = 'Share your own twist or family version of this dish.';
    if (backBtn) backBtn.href = returnUrl;
    if (cancelBtn) cancelBtn.href = returnUrl;
  }

  // Detect primary protein from a dish title
  function detectProteinFromTitle(titleText) {
    const t = (titleText || '').toLowerCase();
    if (t.includes('chicken') || t.includes('manok') || t.includes('inasal')) {
      return 'chicken';
    } else if (
      t.includes('pork') ||
      t.includes('baboy') ||
      t.includes('liempo') ||
      t.includes('bagnet') ||
      t.includes('sisig') ||
      t.includes('lechon')
    ) {
      return 'pork';
    } else if (
      t.includes('beef') ||
      t.includes('baka') ||
      t.includes('bulalo') ||
      t.includes('tapa') ||
      t.includes('kare-kare')
    ) {
      return 'beef';
    }
    return null;
  }

  // Match default category dropdown to the parent dish
  if (!isNewDish && !editVersionId && parentDish && parentDish.category) {
    const parentCat = parentDish.category.toLowerCase();
    if (categorySelect.querySelector(`option[value="${parentCat}"]`)) {
      categorySelect.value = parentCat;
    }
  }

  // Pre-fill fields if editing an existing custom recipe version
  const savedVersions = JSON.parse(localStorage.getItem('suboCustomVersions')) || [];
  const versionToEdit = editVersionId
    ? savedVersions.find((v) => v.id === editVersionId)
    : null;

  if (versionToEdit) {
    if (heading) heading.textContent = 'Edit Your Recipe Version';
    if (subtitle) subtitle.textContent = 'Update your ingredients, steps, or cooking time.';
    if (submitBtn) submitBtn.textContent = 'Save Changes';

    document.getElementById('dishName').value = versionToEdit.name;
    document.getElementById('difficulty').value = versionToEdit.difficulty;
    document.getElementById('cookTime').value = versionToEdit.time;
    document.getElementById('authorName').value = versionToEdit.author;
    document.getElementById('ingredients').value = versionToEdit.ingredients.join('\n');
    document.getElementById('instructions').value = versionToEdit.steps.join('\n');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('dishName').value.trim();
    const difficulty = document.getElementById('difficulty').value;
    const time = document.getElementById('cookTime').value.trim();
    const selectedCategory = categorySelect.value.toLowerCase();
    const author = document.getElementById('authorName').value.trim() || 'Community Chef';
    const defaultImage =
      'https://res.cloudinary.com/jerrick/image/upload/d_642250b563292b35f27461a7.png,f_jpg,fl_progressive,q_auto,w_1024/64805aa4ab39d1001d4bb832.jpg';

    const ingredients = document
      .getElementById('ingredients')
      .value.split('\n')
      .map((item) => item.replace(/^[\s•·▪▫◦‣⁃\-*]+/, '').trim())
      .filter((item) => item !== '');

    const steps = document
      .getElementById('instructions')
      .value.split('\n')
      .map((step) => step.trim())
      .filter((step) => step !== '');

    // Update existing version
    if (versionToEdit) {
      const index = savedVersions.findIndex((v) => v.id === editVersionId);
      if (index !== -1) {
        savedVersions[index] = {
          ...savedVersions[index],
          name,
          difficulty,
          time,
          author,
          ingredients,
          steps
        };
        localStorage.setItem('suboCustomVersions', JSON.stringify(savedVersions));
      }

      alert(`"${name}" has been updated!`);
      window.location.href = `infopage.html?id=${encodeURIComponent(parentDishId)}&version=${encodeURIComponent(editVersionId)}`;
      return;
    }

    // Route same-category variations to Recipe Versions, or promote different proteins/categories to Home Page
    const parentCategory =
      parentDish && parentDish.category ? parentDish.category.toLowerCase() : 'chicken';
    const parentProtein = parentDish ? detectProteinFromTitle(parentDish.name) : null;
    const typedProtein = detectProteinFromTitle(name);

    const categoryChanged = selectedCategory !== parentCategory;
    const proteinChanged = Boolean(
      typedProtein && parentProtein && typedProtein !== parentProtein
    );
    const shouldPromoteToNewDish = isNewDish || categoryChanged || proteinChanged;

    if (shouldPromoteToNewDish) {
      const finalCategory = proteinChanged ? typedProtein : selectedCategory;
      const newDish = {
        id: `dish-${Date.now()}`,
        name,
        difficulty,
        time,
        category: finalCategory,
        author,
        image: defaultImage,
        ingredients,
        steps: steps.map((text, idx) => ({
          title: `Step ${idx + 1}`,
          paragraphs: [text]
        }))
      };

      const currentDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
      currentDishes.unshift(newDish);
      localStorage.setItem('suboCustomDishes', JSON.stringify(currentDishes));

      if (!isNewDish && parentDish) {
        alert(
          `"${name}" is under a different category (${finalCategory}) from ${parentDish.name}, so it was automatically published as a new dish on the Home Page!`
        );
      } else {
        alert(`"${name}" has been added to the Home Page!`);
      }
      window.location.href = 'homepage.html';
    } else {
      const targetDishId = parentDish ? parentDish.id : parentDishId;
      const newVersionId = `ver-${Date.now()}`;
      const newVersion = {
        id: newVersionId,
        dishId: targetDishId,
        name,
        difficulty,
        time,
        author,
        ingredients,
        steps
      };

      savedVersions.unshift(newVersion);
      localStorage.setItem('suboCustomVersions', JSON.stringify(savedVersions));

      alert(`Your "${name}" recipe version has been added to the Recipe Versions tab!`);
      window.location.href = `infopage.html?id=${encodeURIComponent(targetDishId)}&version=${encodeURIComponent(newVersionId)}`;
    }
  });
});