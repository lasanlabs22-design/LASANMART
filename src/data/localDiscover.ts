/** Where a tile in Local leads: a whole category, or a search */
export type LocalTarget = { categoryId: string } | { query: string };

/** Finishes "Search for ..." in the search bar, one after another */
export const searchHints = [
  'electricians',
  'wedding halls',
  'dentists',
  'AC repair',
  'tiffin centres',
  'bridal makeup',
  'bike service',
  'packers & movers',
  'home tutors',
  'photographers',
];

/** Offered when the search bar is tapped. Names match localServices. */
export const popularSearches = [
  'Electricians',
  'Plumbers',
  'AC repair',
  'Dentists',
  'Caterers',
  'Bridal makeup',
  'Bike service',
  'Packers & movers',
  'PG & hostels',
  'Home tutors',
];
