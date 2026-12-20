// The pantry keys connect the chooser, ingredient quantities and shopping list.
const ingredients = {
  rice: 'Cooked rice',
  tomato: 'Tomato',
  onion: 'Onion',
  cumin: 'Cumin seeds',
  turmeric: 'Turmeric',
  peas: 'Peas',
  potato: 'Potato',
  chickpeas: 'Cooked chickpeas',
  lemon: 'Lemon',
  paneer: 'Paneer',
  garlic: 'Garlic',
  spinach: 'Spinach'
}
const sample = ['rice', 'tomato', 'onion', 'cumin', 'turmeric']
const recipes = [
  {
    name: 'Tomato rice', color: '#ffab47',
    needs: {
      rice: '2 cups cooked rice', tomato: '2 medium tomatoes', onion: '1 small onion',
      cumin: '1 tsp cumin seeds', turmeric: '¼ tsp turmeric'
    },
    steps: [
      'Finely chop the onion and tomatoes. Break up any clumps of rice.',
      'Warm 1 tbsp oil in a wide pan. Add the cumin seeds. Once they sizzle, stir in the onion and cook until golden.',
      'Add the tomatoes, turmeric and a pinch of salt. Cook until the tomatoes form a thick sauce.',
      'Fold in the rice. Stir over medium heat until steaming hot throughout. Taste for salt.'
    ]
  },
  {
    name: 'Jeera aloo', color: '#f8c453',
    needs: {
      potato: '3 medium potatoes', cumin: '1½ tsp cumin seeds',
      turmeric: '¼ tsp turmeric', lemon: '½ lemon'
    },
    steps: [
      'Peel and cube the potatoes. Cover with salted water and simmer until a fork slides through. Drain well.',
      'Heat 1 tbsp oil in a wide pan. Add the cumin seeds and let them sizzle.',
      'Add the turmeric and potatoes. Season with salt and turn gently until the edges are crisp.',
      'Take the pan off the heat and squeeze the lemon over the potatoes.'
    ]
  },
  {
    name: 'Lemon pea rice', color: '#f6d552',
    needs: {
      rice: '2 cups cooked rice', peas: '1 cup shelled peas', lemon: '1 lemon',
      cumin: '1 tsp cumin seeds', turmeric: '¼ tsp turmeric'
    },
    steps: [
      'Warm 1 tbsp oil in a wide pan. Fry the cumin seeds until they sizzle.',
      'Add the peas, turmeric, a pinch of salt and a splash of water. Cover and cook until tender.',
      'Mix in the rice. Stir until steaming hot throughout and the grains are evenly yellow.',
      'Take off the heat. Squeeze in half the lemon, taste and serve with the remaining lemon wedges.'
    ]
  },
  {
    name: 'Chana chaat', color: '#ffe39a',
    needs: {
      chickpeas: '2 cups cooked chickpeas', tomato: '1 large tomato',
      onion: '½ small onion', lemon: '1 lemon', cumin: '1 tsp cumin seeds'
    },
    steps: [
      'Drain the chickpeas. Finely dice the tomato and onion.',
      'Toast the cumin seeds in a dry pan until fragrant. Crush with the back of a spoon.',
      'Toss everything together with a pinch of salt and the juice of half the lemon.',
      'Taste and add more lemon juice as needed. Serve with the remaining lemon wedges.'
    ]
  },
  {
    name: 'Matar paneer', color: '#ec6a36',
    needs: {
      paneer: '200 g paneer', peas: '1 cup shelled peas', tomato: '3 medium tomatoes',
      onion: '1 small onion', garlic: '2 garlic cloves', cumin: '1 tsp cumin seeds', turmeric: '¼ tsp turmeric'
    },
    steps: [
      'Cube the paneer. Chop the onion, mince the garlic and grate the tomatoes.',
      'Heat 1 tbsp oil in a pan. Sizzle the cumin seeds, then cook the onion until golden. Stir in the garlic.',
      'Add the tomatoes, turmeric and a pinch of salt. Cook down to a thick paste.',
      'Add the peas and ½ cup water. Simmer until tender, then fold in the paneer. Heat through and adjust the salt.'
    ]
  },
  {
    name: 'Palak paneer', color: '#74a948',
    needs: {
      spinach: '300 g spinach', paneer: '200 g paneer', onion: '1 small onion',
      garlic: '3 garlic cloves', cumin: '1 tsp cumin seeds'
    },
    steps: [
      'Rinse and finely chop the spinach. Dice the onion, mince the garlic and cube the paneer.',
      'Warm 1 tbsp oil and sizzle the cumin seeds. Add the onion and cook until golden. Stir in the garlic.',
      'Add the spinach in handfuls with a pinch of salt. Cook until soft. Mash against the side of the pan.',
      'Loosen with a splash of water. Fold in the paneer and simmer gently until hot throughout.'
    ]
  },
  {
    name: 'Aloo palak', color: '#80aa50',
    needs: {
      potato: '3 medium potatoes', spinach: '250 g spinach', garlic: '3 garlic cloves',
      cumin: '1 tsp cumin seeds', turmeric: '¼ tsp turmeric'
    },
    steps: [
      'Peel and cut the potatoes into small cubes. Chop the washed spinach and slice the garlic.',
      'Heat 1 tbsp oil in a wide pan. Add the cumin seeds and garlic. Stir until fragrant.',
      'Add the potatoes, turmeric, salt and ¼ cup water. Cover and cook until the potatoes are tender.',
      'Stir in the spinach in handfuls. Cook uncovered until the leaves soften and the extra water evaporates.'
    ]
  },
  {
    name: 'Garlic chana', color: '#ee8443',
    needs: {
      chickpeas: '2 cups cooked chickpeas', tomato: '2 medium tomatoes',
      garlic: '4 garlic cloves', cumin: '1 tsp cumin seeds', turmeric: '¼ tsp turmeric'
    },
    steps: [
      'Drain the chickpeas, grate the tomatoes and thinly slice the garlic.',
      'Heat 1 tbsp oil in a saucepan. Add the cumin seeds and garlic. Stir until the garlic turns pale gold.',
      'Stir in the tomatoes, turmeric and salt. Cook until thick, then add the chickpeas and ½ cup water.',
      'Simmer until hot. Mash a spoonful of chickpeas against the pan to thicken the sauce. Taste for salt.'
    ]
  }
]
function match(recipe, pantry) {
  const have = [], missing = []
  for (const key of Object.keys(recipe.needs)) {
    if (pantry.has(key)) have.push(key)
    else missing.push(key)
  }
  return { recipe, have, missing }
}
function rank(pantry) {
  return recipes.map(recipe => match(recipe, pantry))
    .filter(item => item.have.length > 0)
    .sort((a, b) => a.missing.length - b.missing.length || b.have.length - a.have.length)
}
