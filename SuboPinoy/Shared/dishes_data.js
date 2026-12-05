const SuboDishes = (function () {
  const STORAGE_KEY = "subo_pinoy_dishes_v1";

  // Default built-in dishes (shared across Search, Home, and Info pages)
  const defaultDishes = [
    {
      name: "Chicken Adobo",
      category: "Chicken",
      difficulty: "Easy",
      time: "45 minutes",
      minutes: 45,
      image: "../Searchpage/images/chicken.png",
      link: "../Infopage/info_page.html?dish=Chicken%20Adobo"
    },
    {
      name: "Pork Adobo",
      category: "Pork",
      difficulty: "Easy",
      time: "1 Hour",
      minutes: 60,
      image: "../Searchpage/images/pork.png",
      link: "../Infopage/info_page.html?dish=Pork%20Adobo"
    },
    {
      name: "Adobong Pusit",
      category: "Seafood",
      difficulty: "Medium",
      time: "40 minutes",
      minutes: 40,
      image: "../Searchpage/images/pusit.png",
      link: "../Infopage/info_page.html?dish=Adobong%20Pusit"
    },
    {
      name: "Adobong Kangkong",
      category: "Vegetable",
      difficulty: "Easy",
      time: "15 minutes",
      minutes: 15,
      image: "../Searchpage/images/kangkong.png",
      link: "../Infopage/info_page.html?dish=Adobong%20Kangkong"
    },
    {
      name: "Adobo Flakes",
      category: "Chicken",
      difficulty: "Easy",
      time: "30 minutes",
      minutes: 30,
      image: "../Searchpage/images/flakes.png",
      link: "../Infopage/info_page.html?dish=Adobo%20Flakes"
    }
  ];

  // Loads built-in dishes + any user-submitted recipes saved in localStorage
  function getAllDishes() {
    const saved = localStorage.getItem(STORAGE_KEY);
    const customDishes = saved ? JSON.parse(saved) : [];
    return [...defaultDishes, ...customDishes];
  }

  // Lets the Info Page's "+ Add own recipe" button add new meals automatically
  function addDish(newDish) {
    const saved = localStorage.getItem(STORAGE_KEY);
    const customDishes = saved ? JSON.parse(saved) : [];
    customDishes.push(newDish);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customDishes));
  }

  // Reusable search helper that any page can call
  function searchDishes(query = "", category = "All") {
    const cleanQuery = query.trim().toLowerCase();
    return getAllDishes().filter(function (dish) {
      const matchesText = dish.name.toLowerCase().includes(cleanQuery);
      const matchesCategory =
        category === "All" ||
        dish.category.toLowerCase() === category.toLowerCase() ||
        dish.difficulty.toLowerCase() === category.toLowerCase();

      return matchesText && matchesCategory;
    });
  }

  return {
    getAllDishes,
    addDish,
    searchDishes
  };
})();