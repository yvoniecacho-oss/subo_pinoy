// Single shared data store for Subo Pinoy user account, favorites, recipes, and reviews
const SuboUserStore = (function () {
  const USER_KEY = "suboProfileUser_v2";
  const RECIPES_KEY = "suboCustomRecipes";

  // Built-in Filipino dish catalog available across pages with category tags
  const catalogDishes = [
    {
      id: "pork-sinigang",
      name: "Pork Sinigang",
      category: "soup",
      difficulty: "Medium",
      time: "1 hr",
      rating: "4.9",
      image: "https://i.pinimg.com/736x/c3/2f/08/c32f0879160b9fdf0ab68262f9df56f3.jpg"
    },
    {
      id: "chicken-tinola",
      name: "Chicken Tinola",
      category: "soup",
      difficulty: "Easy",
      time: "45 mins",
      rating: "4.8",
      image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400"
    },
    {
      id: "chicken-adobo",
      name: "Chicken Adobo",
      category: "chicken",
      difficulty: "Easy",
      time: "45 mins",
      rating: "5.0",
      image: "https://i.pinimg.com/736x/a5/95/dc/a595dcfe363437bc112efc69ec0c20a6.jpg"
    },
    {
      id: "beef-caldereta",
      name: "Beef Caldereta",
      category: "beef",
      difficulty: "Medium",
      time: "2 hrs",
      rating: "4.8",
      image: "https://i.pinimg.com/736x/52/b6/90/52b6902e073598e2816e91f87b75afe0.jpg"
    },
    {
      id: "lumpia",
      name: "Lumpia",
      category: "appetizer",
      difficulty: "Easy",
      time: "30 mins",
      rating: "4.7",
      image: "https://i.pinimg.com/736x/c4/25/37/c42537aa3cd6e6650eae15216ac0f8b1.jpg"
    },
    {
      id: "lechon-kawali",
      name: "Lechon Kawali",
      category: "pork",
      difficulty: "Medium",
      time: "1 hr 15 mins",
      rating: "4.9",
      image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400"
    }
  ];

  // Default user record with Facebook-style empty silhouette placeholder and split reviews
  const defaultProfile = {
    isLoggedIn: true,
    name: "Kusinerong Juan",
    email: "juan.dela.cruz@wvsu.edu.ph",
    role: "Culinary Explorer",
    password: "password123",
    avatar: "", // Empty avatar triggers silhouette placeholder
    favorites: [
      catalogDishes[0],
      catalogDishes[1],
      catalogDishes[2],
      catalogDishes[3]
    ],
    reviews: [
      {
        id: "rev-1",
        dishName: "Chicken Adobo",
        rating: 5,
        comment: "Marinating the meat overnight made the soy-garlic glaze super rich."
      },
      {
        id: "rev-2",
        dishName: "Pork Sinigang",
        rating: 5,
        comment: "Perfect sourness with fresh kangkong and radish on a rainy day."
      }
    ],
    receivedReviews: [
      {
        id: "rec-1",
        dishName: "Juan's Crispy Pata",
        author: "Maria Santos",
        rating: 5,
        comment: "Tried your recipe for Sunday family lunch and everyone loved the crunch!"
      },
      {
        id: "rec-2",
        dishName: "Juan's Special Pancit Palabok",
        author: "Mark Reyes",
        rating: 4,
        comment: "The shrimp sauce flavor is spot on. Will cook again!"
      }
    ]
  };

  function getUser() {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : structuredClone(defaultProfile);
  }

  function saveUser(userData) {
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
  }

  function getCatalogDishes() {
    return catalogDishes;
  }

  function updateAccount(updates) {
    const user = getUser();
    Object.assign(user, updates);
    saveUser(user);
    return user;
  }

  function addFavorite(dish) {
    const user = getUser();
    if (!dish || !dish.id) return false;
    if (user.favorites.some((item) => item.id === dish.id)) return false;

    user.favorites.unshift({
      id: dish.id,
      name: dish.name,
      category: dish.category || "Filipino",
      difficulty: dish.difficulty || "Easy",
      time: dish.time || "45 mins",
      rating: dish.rating || "4.9",
      image: dish.image
    });
    saveUser(user);
    return true;
  }

  function removeFavorite(dishId) {
    const user = getUser();
    user.favorites = user.favorites.filter((item) => item.id !== dishId);
    saveUser(user);
  }

  function toggleFavorite(dish) {
    const user = getUser();
    const exists = user.favorites.some((item) => item.id === dish.id);
    if (exists) {
      removeFavorite(dish.id);
      return false;
    } else {
      addFavorite(dish);
      return true;
    }
  }

  function isFavorite(dishId) {
    return getUser().favorites.some((item) => item.id === dishId);
  }

  function getCustomRecipes() {
    const raw = localStorage.getItem(RECIPES_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  function createRecipe(recipeInput) {
    const list = getCustomRecipes();
    const newRecipe = {
      id: recipeInput.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4),
      name: recipeInput.name,
      category: recipeInput.category,
      difficulty: recipeInput.difficulty,
      time: recipeInput.time,
      author: getUser().name,
      image: recipeInput.image,
      ingredients: recipeInput.ingredients || [],
      steps: recipeInput.steps || ["Prepare ingredients and cook according to family tradition."]
    };
    list.unshift(newRecipe);
    localStorage.setItem(RECIPES_KEY, JSON.stringify(list));
    return newRecipe;
  }

  function updateRecipe(recipeId, updates) {
    const list = getCustomRecipes();
    const index = list.findIndex((r) => r.id === recipeId);
    if (index !== -1) {
      list[index] = { ...list[index], ...updates };
      localStorage.setItem(RECIPES_KEY, JSON.stringify(list));
    }
  }

  function deleteRecipe(recipeId) {
    const filtered = getCustomRecipes().filter((item) => item.id !== recipeId);
    localStorage.setItem(RECIPES_KEY, JSON.stringify(filtered));
  }

  function createReview(dishName, rating, comment) {
    const user = getUser();
    user.reviews.unshift({
      id: "rev-" + Date.now(),
      dishName: dishName,
      rating: Number(rating),
      comment: comment
    });
    saveUser(user);
  }

  function updateReview(reviewId, updates) {
    const user = getUser();
    const index = user.reviews.findIndex((r) => r.id === reviewId);
    if (index !== -1) {
      user.reviews[index] = { ...user.reviews[index], ...updates };
      saveUser(user);
    }
  }

  function deleteReview(reviewId) {
    const user = getUser();
    user.reviews = user.reviews.filter((r) => r.id !== reviewId);
    saveUser(user);
  }

  return {
    getUser,
    getCatalogDishes,
    updateAccount,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    getCustomRecipes,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    createReview,
    updateReview,
    deleteReview
  };
})();