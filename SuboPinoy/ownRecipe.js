document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('newRecipeForm');
  const categorySelect = document.getElementById('category');
  const timeNumberInput = document.getElementById('cookTimeNumber');
  const unitButtons = document.querySelectorAll('.unit-btn');
  const ingredientsBox = document.getElementById('ingredients');
  const stepsBox = document.getElementById('instructions');
  const cleanIngredientsBtn = document.getElementById('cleanIngredientsBtn');
  const cleanStepsBtn = document.getElementById('cleanStepsBtn');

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

  let selectedTimeUnit = 'mins';

  // Toggle between "mins" and "hrs" buttons
  unitButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTimeUnit = btn.dataset.unit;
      unitButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Format number + selected unit into clean text
  function formatCookingTime(numValue, unit) {
    const num = parseFloat(numValue);
    if (isNaN(num) || num <= 0) return '30 mins';
    if (unit === 'hrs') {
      return num === 1 ? '1 hr' : `${num} hrs`;
    }
    return num === 1 ? '1 min' : `${num} mins`;
  }

  // Parse existing cooking time string back into number and unit when editing
  function parseCookingTime(timeText) {
    const text = String(timeText || '').toLowerCase();
    const numMatch = parseFloat(text);
    const unit = text.includes('hr') || text.includes('hour') ? 'hrs' : 'mins';
    return {
      number: isNaN(numMatch) ? '' : numMatch,
      unit
    };
  }

  // Remove pasted bullet symbols from the start of a line
  function stripLeadingBullet(line) {
    const bullets = ['•', '·', '▪', '▫', '◦', '‣', '⁃', '-', '*'];
    let cleaned = line.trim();
    while (cleaned.length > 0 && bullets.includes(cleaned[0])) {
      cleaned = cleaned.slice(1).trim();
    }
    return cleaned;
  }

  // Add spaces after commas/periods and split bunched-up lines into separate items
  function smartFormatLines(rawText, mode) {
    let spacedText = '';

    for (let i = 0; i < rawText.length; i++) {
      const ch = rawText[i];
      const prev = rawText[i - 1] || '';
      const next = rawText[i + 1] || '';

      spacedText += ch;

      if (ch === ',' && next !== ' ' && next !== '\n' && !(prev >= '0' && prev <= '9' && next >= '0' && next <= '9')) {
        spacedText += ' ';
      }

      if (ch === '.' && next !== ' ' && next !== '\n' && !(prev >= '0' && prev <= '9' && next >= '0' && next <= '9')) {
        spacedText += ' ';
      }
    }

    const initialLines = spacedText.split('\n');
    const resultLines = [];

    for (let i = 0; i < initialLines.length; i++) {
      const line = stripLeadingBullet(initialLines[i]);
      if (!line) continue;

      if (mode === 'ingredients') {
        const commaParts = line.split(',');
        if (commaParts.length >= 3) {
          for (let j = 0; j < commaParts.length; j++) {
            const part = stripLeadingBullet(commaParts[j]);
            if (part) resultLines.push(part);
          }
        } else {
          resultLines.push(line);
        }
      } else {
        let currentStep = '';
        for (let j = 0; j < line.length; j++) {
          const ch = line[j];
          const prev = line[j - 1] || '';
          const next = line[j + 1] || '';
          const isDecimal = ch === '.' && prev >= '0' && prev <= '9' && next >= '0' && next <= '9';

          if (ch === '.' && !isDecimal) {
            const cleanStep = stripLeadingBullet(currentStep);
            if (cleanStep) resultLines.push(cleanStep + '.');
            currentStep = '';
          } else {
            currentStep += ch;
          }
        }
        const leftover = stripLeadingBullet(currentStep);
        if (leftover) resultLines.push(leftover);
      }
    }

    return resultLines;
  }

  if (cleanIngredientsBtn && ingredientsBox) {
    cleanIngredientsBtn.addEventListener('click', () => {
      ingredientsBox.value = smartFormatLines(ingredientsBox.value, 'ingredients').join('\n');
    });
  }

  if (cleanStepsBtn && stepsBox) {
    cleanStepsBtn.addEventListener('click', () => {
      stepsBox.value = smartFormatLines(stepsBox.value, 'steps').join('\n');
    });
  }

  // Look up parent dish from built-in recipes or custom dishes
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
    document.getElementById('authorName').value = versionToEdit.author;
    ingredientsBox.value = versionToEdit.ingredients.join('\n');
    stepsBox.value = versionToEdit.steps.join('\n');

    const parsedTime = parseCookingTime(versionToEdit.time);
    if (timeNumberInput) timeNumberInput.value = parsedTime.number;
    selectedTimeUnit = parsedTime.unit;
    unitButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.unit === selectedTimeUnit);
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('dishName').value.trim();
    const difficulty = document.getElementById('difficulty').value;
    const time = formatCookingTime(timeNumberInput ? timeNumberInput.value : '30', selectedTimeUnit);
    const selectedCategory = categorySelect.value.toLowerCase();
    const author = document.getElementById('authorName').value.trim() || 'Community Chef';
    const defaultImage = 'dbloperz/logo.png';

    const ingredients = smartFormatLines(ingredientsBox.value, 'ingredients');
    const steps = smartFormatLines(stepsBox.value, 'steps');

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