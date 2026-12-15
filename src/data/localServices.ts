/**
 * Every service Local offers to search for, grouped the way people think
 * of them. Nothing here is a business: tapping one runs that search.
 *
 * Each service appears once in the whole file. Owners are offered the
 * same names when they list themselves, so searches and listings match.
 *
 * Marketing (ads, websites, printing, social media) is left out on
 * purpose: that's what Lasan Mart itself does, on Home.
 */
export type LocalService = {
  label: string;
  icon: string;
  /** Where a business offering this belongs (see localCategories) */
  categoryId: string;
};

export type LocalSection = {
  id: string;
  title: string;
  tint: string;
  /** Pale wash behind the section */
  background: string;
  /** "grid" is four to a row; "cards" scrolls sideways */
  layout: 'grid' | 'cards';
  services: LocalService[];
};

/** [label, icon, category when it isn't the section's own] */
type Row = [string, string, string?];

const section = (
  id: string,
  title: string,
  categoryId: string,
  tint: string,
  background: string,
  layout: LocalSection['layout'],
  rows: Row[]
): LocalSection => ({
  id,
  title,
  tint,
  background,
  layout,
  services: rows.map(([label, icon, own]) => ({
    label,
    icon,
    categoryId: own ?? categoryId,
  })),
});

export const localSections: LocalSection[] = [
  section('repairs', 'Repairs at your doorstep', 'home', '#2563EB', '#EFF4FE', 'grid', [
    ['Electricians', 'lightning-bolt'],
    ['Plumbers', 'pipe-wrench'],
    ['Carpenters', 'hand-saw'],
    ['AC repair', 'air-conditioner'],
    ['Fridge repair', 'fridge'],
    ['Washing machine repair', 'washing-machine'],
    ['TV repair', 'television'],
    ['Water purifier repair', 'water-check'],
    ['Geyser repair', 'water-boiler'],
    ['Inverter & battery repair', 'car-battery'],
    ['Gas stove repair', 'stove'],
    ['Mixer & grinder repair', 'blender'],
    ['Microwave repair', 'microwave'],
    ['Motor & pump repair', 'water-pump'],
    ['Lock & key makers', 'key-variant'],
    ['Sewing machine repair', 'needle'],
  ]),
  section('wedding', 'Weddings & parties', 'events', '#B4235A', '#FDEFF4', 'cards', [
    ['Wedding halls', 'home-heart'],
    ['Wedding planners', 'calendar-heart'],
    ['Decorators', 'balloon'],
    ['Caterers', 'chef-hat'],
    ['Photographers', 'camera'],
    ['Videographers', 'video'],
    ['Mehendi artists', 'hand-heart'],
    ['Priests & pandits', 'candle'],
    ['DJs & sound', 'speaker'],
    ['Florists', 'flower'],
    ['Invitation cards', 'email-heart-outline'],
    ['Wedding bands', 'trumpet'],
    ['Tent houses', 'tent'],
    ['Birthday planners', 'cake-variant'],
    ['Return gifts', 'gift'],
    ['Anchors & hosts', 'microphone'],
  ]),
  section('care', 'Home care & cleaning', 'home', '#0F766E', '#ECF7F5', 'grid', [
    ['House cleaning', 'broom'],
    ['Pest control', 'bug'],
    ['Laundry & dry cleaning', 'hanger'],
    ['Maids & cooks', 'account-heart'],
    ['Sofa cleaning', 'sofa'],
    ['Water tank cleaning', 'cup-water'],
    ['Gardeners', 'flower-tulip'],
    ['Babysitters', 'baby-carriage'],
    ['Security guards', 'shield-account'],
    ['Personal drivers', 'steering'],
    ['Septic tank cleaning', 'tanker-truck'],
    ['Scrap dealers', 'recycle'],
  ]),
  section('health', 'Health & medical', 'health', '#C62828', '#FDF0F0', 'grid', [
    ['General doctors', 'doctor'],
    ['Dentists', 'tooth'],
    ['Child doctors', 'baby-face-outline'],
    ['Eye doctors', 'eye'],
    ['Skin doctors', 'face-man-shimmer'],
    ["Women's doctors", 'human-pregnant'],
    ['Medical shops', 'pill'],
    ['Diagnostic labs', 'test-tube'],
    ['Bone & joint doctors', 'bone'],
    ['Heart doctors', 'heart-pulse'],
    ['ENT doctors', 'ear-hearing'],
    ['Physiotherapists', 'human-cane'],
    ['Ambulance services', 'ambulance'],
    ['Blood banks', 'water'],
    ['Ayurveda', 'leaf'],
    ['Homeopathy', 'flower-outline'],
    ['Opticians', 'glasses'],
    ['Home nursing', 'mother-nurse'],
    ['Counsellors', 'head-heart'],
    ['Scan centres', 'radiology-box'],
  ]),
  section('eat', 'Eat & drink', 'food', '#C2500C', '#FEF3EA', 'cards', [
    ['Tiffin centres', 'bowl-mix'],
    ['Andhra meals', 'rice'],
    ['Biryani', 'pot-steam'],
    ['Vegetarian restaurants', 'leaf-circle'],
    ['Coffee & tea', 'coffee'],
    ['Bakeries', 'bread-slice'],
    ['Sweet shops', 'candy'],
    ['Ice cream', 'ice-cream'],
    ['Juice shops', 'cup'],
    ['Pizza & burgers', 'pizza'],
    ['Chinese food', 'noodles'],
    ['Home food delivery', 'food-takeout-box'],
    ['Family restaurants', 'table-furniture'],
    ['Pickles & snacks', 'food-variant'],
  ]),
  section('beauty', 'Beauty & wellness', 'beauty', '#A21CAF', '#FBF0FC', 'grid', [
    ['Ladies parlours', 'face-woman-shimmer'],
    ["Men's salons", 'mustache'],
    ['Bridal makeup', 'lipstick'],
    ['Spas', 'spa'],
    ['Hair treatment', 'hair-dryer'],
    ['Nail art', 'bottle-tonic'],
    ['Tattoo artists', 'draw'],
    ['Yoga classes', 'yoga', 'fitness'],
    ['Personal trainers', 'weight-lifter', 'fitness'],
    ['Zumba classes', 'human-female-dance', 'fitness'],
    ['Swimming pools', 'swim', 'fitness'],
    ['Sports coaching', 'cricket', 'fitness'],
  ]),
  section('learn', 'Learn something', 'education', '#4338CA', '#F0F0FD', 'grid', [
    ['Schools', 'school'],
    ['Colleges', 'domain'],
    ['Play schools', 'toy-brick'],
    ['Home tutors', 'human-male-board'],
    ['Spoken English', 'translate'],
    ['Computer training', 'desktop-classic'],
    ['NEET & EAMCET coaching', 'atom'],
    ['Govt & bank exam coaching', 'file-document-edit'],
    ['Music classes', 'music'],
    ['Dance classes', 'dance-ballroom'],
    ['Art classes', 'palette'],
    ['Study abroad', 'earth'],
    ['Driving schools', 'card-account-details'],
    ['Tailoring classes', 'content-cut'],
  ]),
  section('vehicles', 'Cars & bikes', 'auto', '#B45309', '#FDF6EA', 'grid', [
    ['Car service', 'car-wrench'],
    ['Bike service', 'motorbike'],
    ['Car wash', 'car-wash'],
    ['Tyres & puncture', 'tire'],
    ['Vehicle batteries', 'battery-charging'],
    ['Towing', 'tow-truck'],
    ['Spare parts', 'cog'],
    ['Used cars', 'car-multiple'],
    ['Car showrooms', 'car'],
    ['Bike showrooms', 'moped'],
    ['Car accessories', 'car-seat'],
    ['Denting & painting', 'spray'],
    ['EV charging', 'ev-station'],
    ['RTO agents', 'card-text'],
  ]),
  section('build', 'Build & renovate', 'interiors', '#7C4A12', '#FAF4EC', 'grid', [
    ['Building contractors', 'office-building', 'home'],
    ['Interior designers', 'lamp'],
    ['Painters', 'format-paint', 'home'],
    ['Modular kitchens', 'countertop'],
    ['Architects', 'ruler-square'],
    ['False ceiling', 'ceiling-light'],
    ['Tiles & marble', 'floor-plan'],
    ['Solar panels', 'solar-power', 'home'],
    ['Waterproofing', 'umbrella', 'home'],
    ['Borewell drilling', 'water-well', 'home'],
    ['Welders & fabricators', 'fire', 'home'],
    ['CCTV installers', 'cctv', 'electronics'],
    ['Curtains & blinds', 'curtains'],
    ['Glass & aluminium', 'window-closed-variant'],
    ['Vastu consultants', 'compass'],
    ['Lifts & elevators', 'elevator', 'home'],
  ]),
  section('daily', 'Daily needs', 'retail', '#15803D', '#EEF8F1', 'grid', [
    ['Grocery stores', 'cart'],
    ['Vegetables & fruits', 'fruit-cherries'],
    ['Milk delivery', 'bottle-soda-classic'],
    ['Drinking water cans', 'bottle-soda'],
    ['Gas agencies', 'gas-cylinder'],
    ['Chicken & mutton', 'food-drumstick'],
    ['Fish & seafood', 'fish'],
    ['Rice shops', 'sack'],
    ['Stationery', 'pencil'],
    ['Pooja items', 'candelabra'],
    ['Organic stores', 'sprout'],
    ['Newspaper delivery', 'newspaper'],
  ]),
  section('stay', 'Stay & travel', 'travel', '#0369A1', '#ECF6FC', 'cards', [
    ['Hotels', 'bed'],
    ['Lodges', 'home-city'],
    ['Homestays', 'home-account'],
    ['Resorts', 'palm-tree'],
    ['PG & hostels', 'bunk-bed'],
    ['Travel agents', 'bag-suitcase'],
    ['Tour packages', 'map-marker-path'],
    ['Train & flight tickets', 'ticket-confirmation'],
    ['Passport & visa help', 'passport'],
    ['Currency exchange', 'currency-usd'],
  ]),
  section('rent', 'Rent & hire', 'travel', '#6D28D9', '#F5F0FE', 'grid', [
    ['Taxis & cabs', 'taxi'],
    ['Self-drive cars', 'car-key'],
    ['Bike rental', 'bike'],
    ['Bus & van hire', 'bus'],
    ['Goods vehicles', 'truck', 'other'],
    ['JCB & cranes', 'excavator', 'other'],
    ['Generators on hire', 'engine', 'other'],
    ['Furniture rental', 'chair-rolling', 'other'],
    ['Costume rental', 'tshirt-crew', 'other'],
    ['Laptop rental', 'laptop', 'other'],
    ['Medical equipment rental', 'wheelchair-accessibility', 'other'],
    ['Auto rickshaws', 'rickshaw'],
  ]),
  section('shopping', 'Shops to visit', 'retail', '#BE185D', '#FDF0F6', 'grid', [
    ['Saree shops', 'human-female', 'fashion'],
    ["Men's wear", 'tie', 'fashion'],
    ['Kids wear', 'teddy-bear', 'fashion'],
    ['Tailors & boutiques', 'scissors-cutting', 'fashion'],
    ['Footwear', 'shoe-heel', 'fashion'],
    ['Furniture shops', 'table-chair', 'interiors'],
    ['Home appliances', 'dishwasher', 'electronics'],
    ['Mobile shops', 'cellphone', 'electronics'],
    ['Watches', 'watch'],
    ['Bags & luggage', 'bag-personal'],
    ['Toys', 'puzzle'],
    ['Books', 'book-open-variant'],
    ['Sports goods', 'basketball'],
    ['Hardware & paints', 'screwdriver'],
    ['Kitchenware', 'pot'],
    ['Gold & silver shops', 'gold', 'jewellery'],
    ['Imitation jewellery', 'necklace', 'jewellery'],
    ['Musical instruments', 'guitar-acoustic'],
  ]),
  section('devices', 'Phones & computers', 'electronics', '#0E7490', '#ECF8FA', 'grid', [
    ['Mobile repair', 'cellphone-cog'],
    ['Laptop repair', 'laptop-off'],
    ['Computer repair', 'desktop-tower-monitor'],
    ['Printers & cartridges', 'printer'],
    ['Wi-Fi & broadband', 'wifi'],
    ['Cable & DTH', 'satellite-uplink'],
    ['Data recovery', 'harddisk'],
    ['Computer shops', 'monitor'],
  ]),
  section('property', 'Buy, sell & rent property', 'property', '#1D4ED8', '#EFF3FE', 'cards', [
    ['Houses for rent', 'home-search'],
    ['Flats for sale', 'home-modern'],
    ['Plots for sale', 'sign-real-estate'],
    ['Estate agents', 'account-tie'],
    ['Builders & developers', 'crane'],
    ['Shops & offices for rent', 'store'],
    ['Land surveyors', 'map'],
  ]),
  section('money', 'Money & legal', 'finance', '#047857', '#ECF8F3', 'grid', [
    ['Chartered accountants', 'calculator'],
    ['Lawyers', 'gavel'],
    ['Loan agents', 'hand-coin'],
    ['Insurance agents', 'shield-check'],
    ['Income tax filing', 'file-percent'],
    ['GST registration', 'receipt'],
    ['Gold loans', 'cash-multiple'],
    ['Document writers', 'file-sign'],
    ['Notary', 'stamper'],
    ['Company registration', 'briefcase-check'],
    ['Investment advisors', 'chart-line'],
    ['Online form services', 'form-select'],
  ]),
  section('moving', 'Moving & business help', 'other', '#475569', '#F2F4F7', 'grid', [
    ['Packers & movers', 'truck-fast'],
    ['Courier services', 'package-variant-closed'],
    ['Transport services', 'truck-trailer'],
    ['Warehouses', 'warehouse'],
    ['Placement services', 'account-search'],
    ['Office supplies', 'paperclip'],
    ['Packaging materials', 'package-variant'],
    ['Industrial suppliers', 'factory'],
    ['Xerox & lamination', 'content-copy'],
    ['Event staff', 'account-group'],
    ['Farm supplies', 'tractor'],
    ['Fire safety', 'fire-extinguisher'],
  ]),
  section('pets', 'Pets & more', 'other', '#9A3412', '#FDF3EE', 'cards', [
    ['Vets', 'medical-bag'],
    ['Pet shops', 'paw'],
    ['Pet grooming', 'dog-side'],
    ['Pet boarding', 'dog'],
    ['Dog training', 'whistle'],
    ['Aquariums', 'fishbowl'],
    ['Plant nurseries', 'flower-pollen'],
    ['Astrologers', 'zodiac-leo'],
    ['Old age homes', 'human-male-female'],
    ['Charities', 'charity'],
  ]),
];

export const localServices: LocalService[] = localSections.flatMap(
  (s) => s.services
);

/** Services to offer while someone types, best match first */
export function suggestServices(typed: string, limit = 6): LocalService[] {
  const term = typed.trim().toLowerCase();
  if (term.length < 2) return [];

  const starts: LocalService[] = [];
  const inside: LocalService[] = [];
  for (const s of localServices) {
    const label = s.label.toLowerCase();
    if (label === term) continue;
    if (label.startsWith(term)) starts.push(s);
    else if (label.split(/[^a-z]+/).some((w) => w.startsWith(term)))
      inside.push(s);
  }
  return [...starts, ...inside].slice(0, limit);
}
