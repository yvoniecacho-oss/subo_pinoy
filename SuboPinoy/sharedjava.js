const RECIPES_DATA = {
  'chicken-adobo': {
    id: 'chicken-adobo',
    name: 'Chicken Adobo',
    difficulty: 'Easy',
    time: '45 mins',
    category: 'chicken',
    author: 'Subo Pinoy Original',
<<<<<<< HEAD
    image: 'https://www.recipetineats.com/tachyon/2015/02/Filipino-Chicken-Adobo_6.jpg',
=======
    image: 'https://i.pinimg.com/1200x/31/e7/69/31e7699f71f018f8a88230a8d4cfc356.jpg',
>>>>>>> 83726215a13a9e618b65cb952d9659fa81d65d90
    ingredients: [
      '1 kg chicken thighs and drumsticks',
      '1 head garlic, crushed',
      '4 dried bay leaves',
      '1/3 cup white vinegar',
      '1/2 cup soy sauce',
      '1 tsp whole peppercorns',
      '1 cup water',
      'Salt to taste'
    ],
    steps: [
      {
        title: '1. Marinate the Chicken',
        paragraphs: [
          'Combine the chicken, soy sauce, and crushed garlic in a bowl.',
          'Mix well, cover, and marinate for at least 1 hour (or overnight in the fridge for deeper flavor).'
        ]
      },
      {
        title: '2. Sear the Marinated Chicken',
        paragraphs: [
          'Heat a heavy pot over medium heat. Remove the chicken from the marinade and brown on all sides.',
          'Pour in the remaining marinade including the garlic once the chicken has color.'
        ]
      },
      {
        title: '3. Simmer with Aromatics',
        paragraphs: [
          'Add the water, whole peppercorns, and dried bay leaves. Bring to a boil, then lower to a gentle simmer until tender.',
          'Pour in the white vinegar without stirring for 3–5 minutes, then season with salt and simmer until the sauce thickens.'
        ]
      }
    ]
  },

  'pork-sinigang': {
    id: 'pork-sinigang',
    name: 'Pork Sinigang',
    difficulty: 'Medium',
    time: '1 hr',
    category: 'soup',
    author: 'Subo Pinoy Original',
    image: 'https://i.pinimg.com/1200x/e3/d4/a5/e3d4a5bb5af5bc77027c8dea51ab215e.jpg',
    ingredients: [
      '1 kg pork belly or pork ribs, cut into serving pieces',
      '1 pack tamarind soup base (sinigang mix)',
      '2 medium tomatoes, quartered',
      '1 large onion, quartered',
      '1 daikon radish (labanos), sliced',
      '1 bunch string beans (sitaw), cut into 2-inch lengths',
      '1 bunch kangkong (water spinach)',
      '2 pcs long green chili (siling haba)',
      '8 cups water',
      'Fish sauce (patis) to taste'
    ],
    steps: [
      {
        title: '1. Tenderize the Pork',
        paragraphs: [
          'Place pork, tomatoes, onion, and water in a large pot and bring to a boil.',
          'Skim off any scum that rises, then lower heat and simmer for 40 minutes until pork is tender.'
        ]
      },
      {
        title: '2. Cook the Root & Pod Vegetables',
        paragraphs: [
          'Add the sliced radish and string beans to the broth and simmer for 5 minutes.',
          'Stir in the tamarind soup mix and season with fish sauce.'
        ]
      },
      {
        title: '3. Finish with Greens',
        paragraphs: [
          'Add the long green chilies and kangkong leaves.',
          'Turn off the heat, cover for 2 minutes so the residual heat wilts the kangkong, and serve hot.'
        ]
      }
    ]
  },

  'beef-caldereta': {
    id: 'beef-caldereta',
    name: 'Beef Caldereta',
    difficulty: 'Medium',
    time: '2 hrs',
    category: 'beef',
    author: 'Subo Pinoy Original',
    image: 'https://i.pinimg.com/1200x/1f/cb/45/1fcb45550425b6fc1ffe5a03477c408e.jpg',
    ingredients: [
      '1 kg beef chuck, cubed',
      '1 cup tomato sauce',
      '1/2 cup liver spread',
      '2 potatoes, cubed and fried lightly',
      '1 large carrot, sliced',
      '1 red bell pepper, sliced',
      '1 green bell pepper, sliced',
      '1 onion and 5 cloves garlic, minced',
      '1/2 cup green olives',
      '2 cups beef broth',
      'Salt and ground black pepper to taste'
    ],
    steps: [
      {
        title: '1. Sauté & Braise the Beef',
        paragraphs: [
          'Sauté garlic and onion in oil until fragrant, then add beef cubes and brown lightly.',
          'Pour in beef broth and tomato sauce, cover, and simmer for 1.5 hours until beef is fork-tender.'
        ]
      },
      {
        title: '2. Enrich the Sauce',
        paragraphs: [
          'Stir in the liver spread until completely blended into the tomato broth.',
          'Add the potatoes and carrots and simmer for another 10 minutes.'
        ]
      },
      {
        title: '3. Add Peppers & Olives',
        paragraphs: [
          'Toss in the red and green bell peppers along with the green olives.',
          'Simmer for 3–5 minutes until the sauce is rich and thick, then season with salt and pepper.'
        ]
      }
    ]
  },

  'lumpia': {
    id: 'lumpia',
    name: 'Lumpia',
    difficulty: 'Easy',
    time: '30 mins',
    category: 'appetizer',
    author: 'Subo Pinoy Original',
    image: 'https://i.pinimg.com/736x/54/a1/0f/54a10fe2aea202dcff13ee067ef4e126.jpg',
    ingredients: [
      '500 g ground pork',
      '1 medium carrot, finely minced',
      '1 medium onion, finely minced',
      '4 cloves garlic, minced',
      '1/4 cup green onions, chopped',
      '1 large egg',
      '2 tbsp soy sauce',
      '1 tsp salt and 1/2 tsp ground black pepper',
      '1 pack lumpia wrappers',
      'Cooking oil for deep frying'
    ],
    steps: [
      {
        title: '1. Prepare the Filling',
        paragraphs: [
          'In a large bowl, mix ground pork, minced carrot, onion, garlic, green onions, egg, soy sauce, salt, and pepper until well combined.'
        ]
      },
      {
        title: '2. Roll the Lumpia',
        paragraphs: [
          'Place 1–2 tablespoons of filling near the bottom edge of a lumpia wrapper.',
          'Fold the sides inward, roll tightly upward, and seal the top edge with a dab of water.'
        ]
      },
      {
        title: '3. Fry Until Golden & Crispy',
        paragraphs: [
          'Heat oil in a pan over medium heat and fry the rolls in batches for 4–5 minutes until golden brown.',
          'Drain on paper towels, slice diagonally, and serve with sweet chili sauce.'
        ]
      }
    ]
  }
};
