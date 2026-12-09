document.addEventListener('DOMContentLoaded', () => {
  const DEFAULT_DISH_IMAGE = 'dbloperz/subologo.png';

  const form = document.getElementById('newDishForm');
  const categorySelect = document.getElementById('category');
  const timeNumberInput = document.getElementById('cookTimeNumber');
  const unitButtons = document.querySelectorAll('.unit-btn');
  const ingredientsBox = document.getElementById('ingredients');
  const stepsBox = document.getElementById('instructions');
  const cleanIngredientsBtn = document.getElementById('cleanIngredientsBtn');
  const cleanStepsBtn = document.getElementById('cleanStepsBtn');

  const fileInput = document.getElementById('dishImageFile');
  const urlInput = document.getElementById('dishImageUrl');
  const previewImg = document.getElementById('dishImagePreview');
  const previewLabel = document.getElementById('imagePreviewLabel');
  const clearImageBtn = document.getElementById('clearImageBtn');
  const tabButtons = document.querySelectorAll('.img-tab-btn');
  const tabPanels = document.querySelectorAll('.img-tab-panel');

  const params = new URLSearchParams(window.location.search);
  const editDishId = params.get('edit');
  if (!form || !categorySelect) return;

  const savedDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
  const dishToEdit = editDishId ? savedDishes.find((d) => d.id === editDishId) : null;

  let selectedTimeUnit = 'mins';
  let activeImageTab = 'uploadPanel';
  let uploadedImageData = '';

  // Toggle between "mins" and "hrs" buttons
  unitButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTimeUnit = btn.dataset.unit;
      unitButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Format number + selected unit into clean text (e.g. "45 mins" or "1 hr")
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

  // Check if a character is a digit (0-9)
  function isDigit(ch) {
    return ch >= '0' && ch <= '9';
  }

  // Remove leading bullets or step numbers like "1.", "2)", "•", or "-"
  function stripLeadingMarker(line) {
    const bullets = ['•', '·', '▪', '▫', '◦', '‣', '⁃', '-', '*'];
    let cleaned = line.trim();

    let changed = true;
    while (changed && cleaned.length > 0) {
      changed = false;

      if (bullets.includes(cleaned[0])) {
        cleaned = cleaned.slice(1).trim();
        changed = true;
        continue;
      }

      // Check for leading numbers followed by "." or ")" (e.g., "1. " or "12) ")
      let numEnd = 0;
      while (numEnd < cleaned.length && isDigit(cleaned[numEnd])) {
        numEnd++;
      }
      if (numEnd > 0 && (cleaned[numEnd] === '.' || cleaned[numEnd] === ')')) {
        cleaned = cleaned.slice(numEnd + 1).trim();
        changed = true;
      }
    }

    return cleaned;
  }

  // Check if a period belongs to a common cooking abbreviation (e.g., "tbsp.", "oz.", "min.")
  function isAbbreviationDot(text, dotIndex) {
    const abbrevs = ['tbsp', 'tsp', 'oz', 'lb', 'lbs', 'kg', 'ml', 'pt', 'qt', 'min', 'mins', 'hr', 'hrs', 'approx'];
    let start = dotIndex - 1;
    while (start >= 0 && /[a-zA-Z]/.test(text[start])) {
      start--;
    }
    const wordBeforeDot = text.slice(start + 1, dotIndex).toLowerCase();
    return abbrevs.includes(wordBeforeDot);
  }

  // Add spaces after commas/periods and split bunched-up lines into separate items
  function smartFormatLines(rawText, mode) {
    let spacedText = '';

    for (let i = 0; i < rawText.length; i++) {
      const ch = rawText[i];
      const prev = rawText[i - 1] || '';
      const next = rawText[i + 1] || '';

      spacedText += ch;

      // Add missing space after comma (ignore numbers like 1,000)
      if (ch === ',' && next !== ' ' && next !== '\n' && !(isDigit(prev) && isDigit(next))) {
        spacedText += ' ';
      }

      // Add missing space after period (ignore decimals like 1.5)
      if (ch === '.' && next !== ' ' && next !== '\n' && !(isDigit(prev) && isDigit(next))) {
        spacedText += ' ';
      }
    }

    const initialLines = spacedText.split('\n');
    const resultLines = [];

    for (let i = 0; i < initialLines.length; i++) {
      const rawLine = initialLines[i].trim();
      if (!rawLine) continue;

      if (mode === 'ingredients') {
        const cleanedLine = stripLeadingMarker(rawLine);
        const commaParts = cleanedLine.split(',');
        if (commaParts.length >= 3) {
          for (let j = 0; j < commaParts.length; j++) {
            const part = stripLeadingMarker(commaParts[j]);
            if (part) resultLines.push(part);
          }
        } else if (cleanedLine) {
          resultLines.push(cleanedLine);
        }
      } else {
        // Split cooking steps situationally on sentence periods or inline numbers like "2. "
        let currentStep = '';

        for (let j = 0; j < rawLine.length; j++) {
          const ch = rawLine[j];
          const prev = rawLine[j - 1] || '';
          const next = rawLine[j + 1] || '';

          // Detect inline numbered item starting mid-line (e.g., "...until tender 2. Add vinegar")
          if (isDigit(ch) && (j === 0 || prev === ' ')) {
            let k = j;
            while (k < rawLine.length && isDigit(rawLine[k])) {
              k++;
            }
            const hasMarkerPunct = rawLine[k] === '.' || rawLine[k] === ')';
            const afterMarker = rawLine[k + 1] || '';
            const existingClean = stripLeadingMarker(currentStep);

            if (hasMarkerPunct && (afterMarker === ' ' || /[a-zA-Z]/.test(afterMarker))) {
              if (existingClean.length > 0) {
                resultLines.push(existingClean);
                currentStep = '';
              }
              // Skip the number + dot marker so it doesn't trigger a period split
              j = k;
              continue;
            }
          }

          const isDecimal = ch === '.' && isDigit(prev) && isDigit(next);
          const isAbbrev = ch === '.' && isAbbreviationDot(rawLine, j);

          if (ch === '.' && !isDecimal && !isAbbrev) {
            const cleanStep = stripLeadingMarker(currentStep);
            if (cleanStep) resultLines.push(cleanStep + '.');
            currentStep = '';
          } else {
            currentStep += ch;
          }
        }

        const leftover = stripLeadingMarker(currentStep);
        if (leftover) resultLines.push(leftover);
      }
    }

    return resultLines;
  }

  // Clean & Split buttons so users can preview formatted lines right inside the box
  if (cleanIngredientsBtn && ingredientsBox) {
    cleanIngredientsBtn.addEventListener('click', () => {
      const cleaned = smartFormatLines(ingredientsBox.value, 'ingredients');
      ingredientsBox.value = cleaned.join('\n');
    });
  }

  if (cleanStepsBtn && stepsBox) {
    cleanStepsBtn.addEventListener('click', () => {
      const cleaned = smartFormatLines(stepsBox.value, 'steps');
      stepsBox.value = cleaned.join('\n');
    });
  }

  // Switch between "Upload Image" and "Paste Image Link" tabs
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeImageTab = btn.dataset.tab;
      tabButtons.forEach((b) => b.classList.remove('active'));
      tabPanels.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const targetPanel = document.getElementById(activeImageTab);
      if (targetPanel) targetPanel.classList.add('active');
      updatePreviewFromActiveTab();
    });
  });

  // Resize uploaded image so it fits cleanly inside browser localStorage
  function compressImageFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 800;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = () => resolve(DEFAULT_DISH_IMAGE);
        img.src = event.target.result;
      };
      reader.onerror = () => resolve(DEFAULT_DISH_IMAGE);
      reader.readAsDataURL(file);
    });
  }

  function updatePreviewFromActiveTab() {
    if (!previewImg || !previewLabel) return;

    if (activeImageTab === 'uploadPanel' && uploadedImageData) {
      previewImg.src = uploadedImageData;
      previewLabel.textContent = 'Uploaded photo ready';
    } else if (activeImageTab === 'linkPanel' && urlInput && urlInput.value.trim() !== '') {
      previewImg.src = urlInput.value.trim();
      previewLabel.textContent = 'Linked web image preview';
    } else {
      previewImg.src = DEFAULT_DISH_IMAGE;
      previewLabel.textContent = `Default photo: ${DEFAULT_DISH_IMAGE}`;
    }
  }

  if (previewImg) {
    previewImg.addEventListener('error', () => {
      previewImg.src = DEFAULT_DISH_IMAGE;
      if (previewLabel) {
        previewLabel.textContent = `Could not load link — using ${DEFAULT_DISH_IMAGE}`;
      }
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) {
        uploadedImageData = '';
        updatePreviewFromActiveTab();
        return;
      }
      uploadedImageData = await compressImageFile(file);
      updatePreviewFromActiveTab();
    });
  }

  if (urlInput) {
    urlInput.addEventListener('input', updatePreviewFromActiveTab);
  }

  if (clearImageBtn) {
    clearImageBtn.addEventListener('click', () => {
      uploadedImageData = '';
      if (fileInput) fileInput.value = '';
      if (urlInput) urlInput.value = '';
      updatePreviewFromActiveTab();
    });
  }

  // Classify dish title and ingredients when category is left on "auto"
  function autoClassifyDish(dishName, ingredientsText) {
    const title = dishName.toLowerCase();
    const ing = ingredientsText.toLowerCase();

    if (
      title.includes('chicken') ||
      title.includes('manok') ||
      title.includes('inasal') ||
      title.includes('tinola') ||
      ing.includes('chicken')
    ) {
      return 'chicken';
    } else if (
      title.includes('pork') ||
      title.includes('baboy') ||
      title.includes('lechon') ||
      title.includes('sisig') ||
      title.includes('bagnet') ||
      title.includes('liempo') ||
      ing.includes('pork')
    ) {
      return 'pork';
    } else if (
      title.includes('beef') ||
      title.includes('baka') ||
      title.includes('bulalo') ||
      title.includes('kare-kare') ||
      title.includes('tapa') ||
      title.includes('caldereta') ||
      ing.includes('beef')
    ) {
      return 'beef';
    } else if (
      title.includes('soup') ||
      title.includes('sinigang') ||
      title.includes('nilaga') ||
      title.includes('sabaw') ||
      title.includes('mami') ||
      title.includes('batchoy')
    ) {
      return 'soup';
    }

    return 'appetizer';
  }

  // Pre-fill form fields when editing an existing custom dish
  if (dishToEdit) {
    const heading = document.querySelector('.form-header h2');
    const subtitle = document.querySelector('.form-header .subtitle');
    const submitBtn = document.querySelector('.submit-btn');
    const backBtn = document.querySelector('.back-btn');
    const cancelBtn = document.querySelector('.cancel-btn');

    if (heading) heading.textContent = 'Edit Pinoy Dish';
    if (subtitle) subtitle.textContent = 'Update the details of your published dish.';
    if (submitBtn) submitBtn.textContent = 'Save Dish Changes';
    if (backBtn) backBtn.href = `infopage.html?id=${encodeURIComponent(editDishId)}`;
    if (cancelBtn) cancelBtn.href = `infopage.html?id=${encodeURIComponent(editDishId)}`;

    document.getElementById('dishName').value = dishToEdit.name;
    categorySelect.value = dishToEdit.category || 'auto';
    document.getElementById('difficulty').value = dishToEdit.difficulty;
    document.getElementById('authorName').value = dishToEdit.author || '';
    ingredientsBox.value = dishToEdit.ingredients.join('\n');
    stepsBox.value = dishToEdit.steps
      .map((s) => (typeof s === 'object' ? s.paragraphs.join(' ') : s))
      .join('\n');

    const parsedTime = parseCookingTime(dishToEdit.time);
    if (timeNumberInput) timeNumberInput.value = parsedTime.number;
    selectedTimeUnit = parsedTime.unit;
    unitButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.unit === selectedTimeUnit);
    });

    if (dishToEdit.image && dishToEdit.image !== DEFAULT_DISH_IMAGE) {
      if (dishToEdit.image.startsWith('data:image')) {
        uploadedImageData = dishToEdit.image;
      } else if (urlInput) {
        urlInput.value = dishToEdit.image;
        const linkTabBtn = document.querySelector('.img-tab-btn[data-tab="linkPanel"]');
        if (linkTabBtn) linkTabBtn.click();
      }
      updatePreviewFromActiveTab();
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('dishName').value.trim();
    const difficulty = document.getElementById('difficulty').value;
    const time = formatCookingTime(timeNumberInput ? timeNumberInput.value : '30', selectedTimeUnit);
    const author = document.getElementById('authorName').value.trim() || 'Community Chef';

    let finalImage = DEFAULT_DISH_IMAGE;
    if (activeImageTab === 'uploadPanel' && uploadedImageData) {
      finalImage = uploadedImageData;
    } else if (activeImageTab === 'linkPanel' && urlInput && urlInput.value.trim() !== '') {
      finalImage = urlInput.value.trim();
    }

    const ingredients = smartFormatLines(ingredientsBox.value, 'ingredients');
    const steps = smartFormatLines(stepsBox.value, 'steps');

    const chosenCategory =
      categorySelect.value === 'auto'
        ? autoClassifyDish(name, ingredients.join(' '))
        : categorySelect.value;

    const formattedSteps = steps.map((text, idx) => ({
      title: `Step ${idx + 1}`,
      paragraphs: [text]
    }));

    if (dishToEdit) {
      const index = savedDishes.findIndex((d) => d.id === editDishId);
      if (index !== -1) {
        savedDishes[index] = {
          ...savedDishes[index],
          name,
          difficulty,
          time,
          category: chosenCategory,
          author,
          image: finalImage,
          ingredients,
          steps: formattedSteps
        };
        localStorage.setItem('suboCustomDishes', JSON.stringify(savedDishes));
      }

      alert(`"${name}" has been updated!`);
      window.location.href = `infopage.html?id=${encodeURIComponent(editDishId)}`;
    } else {
      const newDish = {
        id: `dish-${Date.now()}`,
        name,
        difficulty,
        time,
        category: chosenCategory,
        author,
        image: finalImage,
        ingredients,
        steps: formattedSteps
      };

      savedDishes.unshift(newDish);
      localStorage.setItem('suboCustomDishes', JSON.stringify(savedDishes));

      alert(`"${name}" has been published to Subo Pinoy!`);
      window.location.href = 'homepage.html';
    }
  });
});