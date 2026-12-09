document.addEventListener('DOMContentLoaded', () => {
  const DEFAULT_DISH_IMAGE = 'dbploperz/logo.png';

  const form = document.getElementById('newDishForm');
  const categorySelect = document.getElementById('category');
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

  let activeImageTab = 'uploadPanel';
  let uploadedImageData = '';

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
    document.getElementById('cookTime').value = dishToEdit.time;
    document.getElementById('authorName').value = dishToEdit.author || '';
    document.getElementById('ingredients').value = dishToEdit.ingredients.join('\n');
    document.getElementById('instructions').value = dishToEdit.steps
      .map((s) => (typeof s === 'object' ? s.paragraphs.join(' ') : s))
      .join('\n');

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
    const time = document.getElementById('cookTime').value.trim();
    const author = document.getElementById('authorName').value.trim() || 'Community Chef';

    // Pick uploaded image, pasted link, or fallback dbploperz/logo.png
    let finalImage = DEFAULT_DISH_IMAGE;
    if (activeImageTab === 'uploadPanel' && uploadedImageData) {
      finalImage = uploadedImageData;
    } else if (activeImageTab === 'linkPanel' && urlInput && urlInput.value.trim() !== '') {
      finalImage = urlInput.value.trim();
    }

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