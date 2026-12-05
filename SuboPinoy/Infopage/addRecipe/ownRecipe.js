document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('newRecipeForm');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('dishName').value.trim();
    const difficulty = document.getElementById('difficulty').value;
    const time = document.getElementById('cookTime').value.trim();
    const category = document.getElementById('category').value;
    const author = document.getElementById('authorName').value.trim() || 'Community Chef';
    const image = document.getElementById('imageUrl').value.trim();

    // Split text boxes by line into clean arrays
    const ingredients = document
      .getElementById('ingredients')
      .value.split('\n')
      .map((item) => item.trim())
      .filter((item) => item !== '');

    const steps = document
      .getElementById('instructions')
      .value.split('\n')
      .map((step) => step.trim())
      .filter((step) => step !== '');

    // Create a recipe object matching your home_page.js format
    const newRecipe = {
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name,
      difficulty,
      time,
      category,
      author,
      image,
      ingredients,
      steps
    };

    // Load any previously saved custom recipes, add the new one, and save back
    const savedRecipes = JSON.parse(localStorage.getItem('suboCustomRecipes')) || [];
    savedRecipes.unshift(newRecipe);
    localStorage.setItem('suboCustomRecipes', JSON.stringify(savedRecipes));

    alert(`"${name}" has been added to Subo Pinoy!`);
    window.location.href = '../Homepage/home_page.html';
  });

  window.location.href = '../info_page.html';
  
});