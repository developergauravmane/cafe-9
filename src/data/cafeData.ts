import { MessageCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const CAFE_WHATSAPP_NUMBER = '918888625231';
export const CAFE_WHATSAPP_DISPLAY = '88886 25231';
export const CAFE_WHATSAPP_URL = `https://wa.me/${CAFE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hello Cafe #9, I would like to inquire about...'
)}`;
export const CAFE_MAPS_URL = 'https://maps.app.goo.gl/SH1fEVRa9TGMcapx5';
export const CAFE_INSTAGRAM_URL = 'https://www.instagram.com/cafe9_umarkhed/';
export const CAFE_PHONE_NUMBER = '+918888625231';
export const CAFE_PHONE_URL = `tel:${CAFE_PHONE_NUMBER}`;
export const CAFE_OWNER = 'Amol Deosarkar';
export const CAFE_LOCATION = 'Umarkhed, Maharashtra, India';

export const CAFE_IMAGES = {
  heroInterior: '/assets/aistudio/cafe3_27939896.heic',
  counterWarm: '/assets/aistudio/Bright_Creative_Cafe__Lobby_0c3cfd3e.png',
  pizza: '/src/assets/images/cafe_pizza_1797664425352.jpg',
  paneerPizza: '/src/assets/images/cafe_pizza_1797664425352.jpg',
  burger: '/src/assets/images/cafe_burger_1797664427011.jpg',
  doubleBurger: '/src/assets/images/cafe_burger_1797664427011.jpg',
  coffee: '/src/assets/images/cafe_coffee_1797664425367.jpg',
  coldCoffee: '/src/assets/images/cafe_coffee_1797664425367.jpg',
  sandwich: '/src/assets/images/cafe_sandwich_fries_1797664424931.jpg',
  paneerSandwich: '/src/assets/images/cafe_sandwich_fries_1797664424931.jpg',
  brownie: '/src/assets/images/cafe_brownie_1797664426835.jpg',
  brownieIceCream: '/src/assets/images/cafe_brownie_1797664426835.jpg',
  milkshake: '/src/assets/images/cafe_milkshake_1797664426599.jpg',
  kitkatShake: '/src/assets/images/cafe_milkshake_1797664426599.jpg',
  snacks: '/src/assets/images/cafe_sandwich_fries_1797664424931.jpg',
  periFries: '/src/assets/images/cafe_sandwich_fries_1797664424931.jpg',
  birthday: '/src/assets/images/natural_birthday_1797671872082.jpg',
  anniversary: '/src/assets/images/natural_anniversary_1797671873312.jpg',
  gettogether: '/src/assets/images/natural_gettogether_1797671873798.jpg',
  specialParty: '/src/assets/images/celebration_party_1797671743973.jpg',
};

export interface MenuItem {
  name: string;
  desc: string;
  image: string;
  badge: 'Suggested' | 'Favourite';
}

export type MenuCategoryId =
  | 'pizza'
  | 'burgers'
  | 'coffee'
  | 'sandwiches'
  | 'brownies'
  | 'milkshakes'
  | 'snacks';

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  shortLabel: string;
  tagline: string;
  coverImage: string;
  items: MenuItem[];
}

export const CAFE9_MENU_DATA: MenuCategory[] = [
  {
    id: 'pizza',
    label: 'Pizza',
    shortLabel: 'Pizza',
    tagline: 'Hand-stretched crusts & molten cheese',
    coverImage: CAFE_IMAGES.pizza,
    items: [
      {
        name: 'Margherita Pizza',
        desc: 'Classic tomato base with melted mozzarella and fresh basil leaves.',
        image: CAFE_IMAGES.pizza,
        badge: 'Suggested',
      },
      {
        name: 'Farmhouse Pizza',
        desc: 'Loaded with bell peppers, sweet corn, onions, and rich mozzarella.',
        image: CAFE_IMAGES.pizza,
        badge: 'Suggested',
      },
      {
        name: 'Cheese Burst Pizza',
        desc: 'Extra molten cheese crust baked until golden and bubbly.',
        image: CAFE_IMAGES.pizza,
        badge: 'Favourite',
      },
      {
        name: 'Paneer Pizza',
        desc: 'Spiced paneer cubes paired with crisp veggies and herbs.',
        image: CAFE_IMAGES.paneerPizza,
        badge: 'Favourite',
      },
      {
        name: 'Peri Peri Pizza',
        desc: 'Zesty peri-peri seasoned toppings with a bold smoky finish.',
        image: CAFE_IMAGES.paneerPizza,
        badge: 'Suggested',
      },
    ],
  },
  {
    id: 'burgers',
    label: 'Burgers',
    shortLabel: 'Burgers',
    tagline: 'Toasted brioche & crispy patties',
    coverImage: CAFE_IMAGES.burger,
    items: [
      {
        name: 'Classic Veg Burger',
        desc: 'Crispy vegetable patty with fresh lettuce and signature house sauce.',
        image: CAFE_IMAGES.burger,
        badge: 'Suggested',
      },
      {
        name: 'Cheese Burger',
        desc: 'Toasted brioche bun layered with melted cheddar and crisp greens.',
        image: CAFE_IMAGES.burger,
        badge: 'Favourite',
      },
      {
        name: 'Crispy Burger',
        desc: 'Golden crunch patty with tangy dressing and crunchy slaw.',
        image: CAFE_IMAGES.doubleBurger,
        badge: 'Suggested',
      },
      {
        name: 'Double Patty Burger',
        desc: 'Hearty twin patties stacked with double cheese for big appetites.',
        image: CAFE_IMAGES.doubleBurger,
        badge: 'Favourite',
      },
    ],
  },
  {
    id: 'coffee',
    label: 'Coffee & Hot Beverages',
    shortLabel: 'Coffee',
    tagline: 'Rich brews & signature cold coffee',
    coverImage: CAFE_IMAGES.coffee,
    items: [
      {
        name: 'Espresso',
        desc: 'Rich, concentrated single-origin shot with a golden crema.',
        image: CAFE_IMAGES.coffee,
        badge: 'Suggested',
      },
      {
        name: 'Cappuccino',
        desc: 'Balanced espresso topped with velvety steamed milk foam.',
        image: CAFE_IMAGES.coffee,
        badge: 'Suggested',
      },
      {
        name: 'Café Latte',
        desc: 'Smooth espresso folded into silky warm milk.',
        image: CAFE_IMAGES.coffee,
        badge: 'Suggested',
      },
      {
        name: 'Hot Chocolate',
        desc: 'Deep cocoa warmth finished with a creamy chocolate swirl.',
        image: CAFE_IMAGES.coffee,
        badge: 'Suggested',
      },
      {
        name: 'Cold Coffee',
        desc: 'Chilled, frothy blended coffee crafted for warm afternoons.',
        image: CAFE_IMAGES.coldCoffee,
        badge: 'Favourite',
      },
      {
        name: 'Chocolate Coffee',
        desc: 'Iced coffee infused with rich chocolate syrup.',
        image: CAFE_IMAGES.coldCoffee,
        badge: 'Suggested',
      },
    ],
  },
  {
    id: 'sandwiches',
    label: 'Sandwiches',
    shortLabel: 'Sandwiches',
    tagline: 'Golden grilled & stacked club layers',
    coverImage: CAFE_IMAGES.sandwich,
    items: [
      {
        name: 'Veg Grilled Sandwich',
        desc: 'Garden-fresh vegetables grilled between golden buttered bread.',
        image: CAFE_IMAGES.sandwich,
        badge: 'Suggested',
      },
      {
        name: 'Cheese Sandwich',
        desc: 'Melted cheese blend toasted to a crisp golden crunch.',
        image: CAFE_IMAGES.sandwich,
        badge: 'Suggested',
      },
      {
        name: 'Corn Sandwich',
        desc: 'Sweet corn and creamy herbs grilled until crisp.',
        image: CAFE_IMAGES.sandwich,
        badge: 'Suggested',
      },
      {
        name: 'Paneer Sandwich',
        desc: 'Seasoned paneer filling with aromatic spices and cheese.',
        image: CAFE_IMAGES.paneerSandwich,
        badge: 'Favourite',
      },
      {
        name: 'Club Sandwich',
        desc: 'Triple-layered toasted sandwich stacked for sharing.',
        image: CAFE_IMAGES.paneerSandwich,
        badge: 'Favourite',
      },
    ],
  },
  {
    id: 'brownies',
    label: 'Brownies & Desserts',
    shortLabel: 'Brownies',
    tagline: 'Warm chocolate fudge & ice cream',
    coverImage: CAFE_IMAGES.brownie,
    items: [
      {
        name: 'Chocolate Brownie',
        desc: 'Dense, fudgy dark chocolate square baked fresh.',
        image: CAFE_IMAGES.brownie,
        badge: 'Suggested',
      },
      {
        name: 'Chocolate Fudge Brownie',
        desc: 'Warm gooey chocolate fudge brownie with rich cocoa depth.',
        image: CAFE_IMAGES.brownie,
        badge: 'Suggested',
      },
      {
        name: 'Brownie with Ice Cream',
        desc: 'Warm brownie crowned with chilled vanilla ice cream.',
        image: CAFE_IMAGES.brownieIceCream,
        badge: 'Favourite',
      },
      {
        name: 'Chocolate Cake',
        desc: 'Soft, layered chocolate sponge with silky ganache.',
        image: CAFE_IMAGES.brownieIceCream,
        badge: 'Suggested',
      },
    ],
  },
  {
    id: 'milkshakes',
    label: 'Milkshakes',
    shortLabel: 'Shakes',
    tagline: 'Thick Oreo, KitKat & classic shakes',
    coverImage: CAFE_IMAGES.milkshake,
    items: [
      {
        name: 'Chocolate Shake',
        desc: 'Thick, creamy chocolate milkshake blended to perfection.',
        image: CAFE_IMAGES.milkshake,
        badge: 'Suggested',
      },
      {
        name: 'Oreo Shake',
        desc: 'Crunchy Oreo cookies whipped with chilled cream.',
        image: CAFE_IMAGES.milkshake,
        badge: 'Favourite',
      },
      {
        name: 'Strawberry Shake',
        desc: 'Sweet strawberry cream shake with a refreshing finish.',
        image: CAFE_IMAGES.milkshake,
        badge: 'Suggested',
      },
      {
        name: 'Vanilla Shake',
        desc: 'Classic smooth vanilla bean milkshake.',
        image: CAFE_IMAGES.kitkatShake,
        badge: 'Suggested',
      },
      {
        name: 'KitKat Shake',
        desc: 'Crisp chocolate wafer crunch blended into a rich shake.',
        image: CAFE_IMAGES.kitkatShake,
        badge: 'Favourite',
      },
    ],
  },
  {
    id: 'snacks',
    label: 'Snacks & Sides',
    shortLabel: 'Snacks',
    tagline: 'Crispy fries, garlic bread & nachos',
    coverImage: CAFE_IMAGES.snacks,
    items: [
      {
        name: 'French Fries',
        desc: 'Golden, crisp-salted potato fries served piping hot.',
        image: CAFE_IMAGES.snacks,
        badge: 'Suggested',
      },
      {
        name: 'Peri Peri Fries',
        desc: 'Crispy fries tossed in bold peri-peri spice.',
        image: CAFE_IMAGES.periFries,
        badge: 'Favourite',
      },
      {
        name: 'Garlic Bread',
        desc: 'Toasted herb garlic bread brushed with warm butter.',
        image: CAFE_IMAGES.snacks,
        badge: 'Suggested',
      },
      {
        name: 'Nachos',
        desc: 'Crunchy tortilla chips served with creamy dip.',
        image: CAFE_IMAGES.periFries,
        badge: 'Suggested',
      },
    ],
  },
];

export const SIGNATURE_HIGHLIGHTS = [
  {
    id: 'pizza' as MenuCategoryId,
    title: 'Artisan Pizzas',
    eyebrow: 'Signature Category',
    description:
      'Golden baked crusts with molten cheese, crisp vegetables, and spiced paneer toppings.',
    image: CAFE_IMAGES.pizza,
    alt: 'Cheese Burst and Farmhouse Pizza',
  },
  {
    id: 'coffee' as MenuCategoryId,
    title: 'Coffee & Cold Brews',
    eyebrow: 'Signature Category',
    description:
      'Smooth blended cold coffee, velvety cappuccinos, and comforting hot chocolate.',
    image: CAFE_IMAGES.coffee,
    alt: 'Cold Coffee and Cappuccino',
  },
  {
    id: 'brownies' as MenuCategoryId,
    title: 'Warm Brownie Indulgence',
    eyebrow: 'Signature Category',
    description:
      'Rich chocolate fudge brownies served warm with velvety vanilla ice cream.',
    image: CAFE_IMAGES.brownie,
    alt: 'Chocolate Fudge Brownie with Ice Cream',
  },
];

export const CELEBRATION_CARDS = [
  {
    title: 'Birthday Celebrations',
    description:
      'Balloon arrangements, custom backdrops, and unforgettable birthday moments.',
    image: CAFE_IMAGES.birthday,
    alt: 'Birthday celebrations with balloon decor at Cafe #9',
  },
  {
    title: 'Anniversary Celebrations',
    description:
      'Romantic warm lighting, intimate seating, and special occasion ambience.',
    image: CAFE_IMAGES.anniversary,
    alt: 'Romantic anniversary table setup at Cafe #9',
  },
  {
    title: 'Friends & Family Get-Together',
    description:
      'Comfortable group seating for lively conversations and shared platters.',
    image: CAFE_IMAGES.gettogether,
    alt: 'Friends and family get-together at Cafe #9',
  },
  {
    title: 'Special Parties',
    description:
      'Curated small celebrations, party decor, and group gathering setups.',
    image: CAFE_IMAGES.specialParty,
    alt: 'Special parties and evening gatherings at Cafe #9',
  },
];

export const GALLERY_CATEGORIES = [
  'All',
  'Café Interior',
  'Ambience',
  'Food & Drinks',
  'Birthday Celebrations',
  'Special Moments',
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export interface GalleryItem {
  category: Exclude<GalleryCategory, 'All'>;
  title: string;
  src: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    category: 'Café Interior',
    title: 'Warm Evening Ambience',
    src: CAFE_IMAGES.heroInterior,
  },
  {
    category: 'Ambience',
    title: 'Artisan Espresso Counter',
    src: CAFE_IMAGES.counterWarm,
  },
  {
    category: 'Birthday Celebrations',
    title: 'Birthday Balloon Setup',
    src: CAFE_IMAGES.birthday,
  },
  {
    category: 'Special Moments',
    title: 'Anniversary Candlelight',
    src: CAFE_IMAGES.anniversary,
  },
  {
    category: 'Special Moments',
    title: 'Friends & Family Table',
    src: CAFE_IMAGES.gettogether,
  },
  {
    category: 'Food & Drinks',
    title: 'Freshly Brewed Coffee',
    src: CAFE_IMAGES.coffee,
  },
];

export const FACILITIES = [
  {
    id: 'seating',
    title: 'Comfortable Seating',
    description:
      'Cozy booths and relaxed tables for solo coffee breaks or long conversations.',
  },
  {
    id: 'decor',
    title: 'Birthday Decoration',
    description:
      'Balloon arches, warm backdrops, and festive table arrangements on request.',
  },
  {
    id: 'groups',
    title: 'Group Get-Togethers',
    description:
      'Spacious arrangements for college friends, families, and weekend catch-ups.',
  },
  {
    id: 'dinein',
    title: 'Dine-In Experience',
    description:
      'Warm lighting, soothing music, and freshly prepared dishes served at your table.',
  },
  {
    id: 'takeaway',
    title: 'Takeaway',
    description:
      'Grab your favourite coffee, shakes, and snacks packed fresh for the road.',
  },
  {
    id: 'wifi',
    title: 'Café Ambience & Wi-Fi',
    description:
      'Relaxed atmosphere suited for casual hangouts and connected downtime.',
  },
] as const;

export const WHATSAPP_TILES = [
  {
    src: CAFE_IMAGES.heroInterior,
    alt: 'Cafe #9 interior vibe',
    caption: 'Chat on WhatsApp',
  },
  {
    src: CAFE_IMAGES.coffee,
    alt: 'Cafe #9 signature cold coffee',
    caption: 'Order & Inquire',
  },
  {
    src: CAFE_IMAGES.birthday,
    alt: 'Birthday celebrations at Cafe #9',
    caption: 'Plan Celebration',
  },
  {
    src: CAFE_IMAGES.brownie,
    alt: 'Chocolate fudge brownie dessert',
    caption: 'Contact Owner',
  },
];
