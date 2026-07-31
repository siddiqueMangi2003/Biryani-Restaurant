export const menu = [
  {
    name: 'Karachi Biryani (Sindhi Biryani)',
    profile: 'Bold, spicy and vibrant, finished with mint and crispy fried onions.',
    spice: 'hot',
    ingredients: ['rice', 'meat', 'aromatic spices', 'mint', 'fried onions']
  },
  {
    name: 'Kolkata Biryani',
    profile: 'Fragrant and balanced, with meat, potatoes and Mughlai-Bengali spices.',
    spice: 'medium',
    ingredients: ['rice', 'meat', 'potatoes', 'aromatic spices']
  },
  {
    name: 'Lucknowi Biryani (Awadhi Biryani)',
    profile: 'Delicate and aromatic, with tender meat, fried onions, nuts and herbs.',
    spice: 'mild',
    ingredients: ['rice', 'meat', 'aromatic spices', 'fried onions', 'nuts', 'fresh herbs']
  }
];

export const restaurantInfo = {
  locations: ['Corvin Negyed', 'Vaci Utca', 'Deak Ferenc Ter'],
  reservationTimes: ['17:30', '18:30', '19:30', '20:30', '21:30'],
  email: 'info@biryanihouse.com',
  phone: '+1234567890'
};

export function getMenu({ spice = 'any' } = {}) {
  return spice === 'any' ? menu : menu.filter((dish) => dish.spice === spice);
}

export function recommendDish({ preference = '' } = {}) {
  const query = preference.toLowerCase();
  if (/mild|delicate|gentle|nut/.test(query)) return menu[2];
  if (/potato|balanced|medium|kolkata/.test(query)) return menu[1];
  if (/hot|spicy|bold|karachi/.test(query)) return menu[0];
  return menu[1];
}

export function getRestaurantInfo() {
  return restaurantInfo;
}

export function demoReply(message) {
  const query = message.toLowerCase();
  if (/location|where|address/.test(query)) {
    return `You can choose Corvin Negyed, Vaci Utca, or Deak Ferenc Ter in Budapest. Open the Locations page for details.`;
  }
  if (/reserve|reservation|book|table|time/.test(query)) {
    return `I can guide you, but I cannot confirm a table in chat. Use the Reservation page to request 17:30, 18:30, 19:30, 20:30, or 21:30.`;
  }
  if (/allerg|nut|diet|veget|vegan|gluten/.test(query)) {
    return `Our published menu is limited, and the Lucknowi Biryani includes nuts. Please contact the restaurant at ${restaurantInfo.phone} to confirm ingredients, allergens, and cross-contact before ordering.`;
  }
  if (/menu|dish|recommend|spicy|mild|potato|biryani/.test(query)) {
    const dish = recommendDish({ preference: message });
    return `Try the ${dish.name}: ${dish.profile} If you have allergies, please confirm ingredients with the restaurant.`;
  }
  return `I can help with signature biryanis, locations, and reservation guidance. Try asking “Which dish is mild?” or “Where are your locations?”`;
}
