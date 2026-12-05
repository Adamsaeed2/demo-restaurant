import menuData from '../../menu.json';
import { DEFAULT_WHITE_LABEL_SETTINGS } from '../config/whiteLabelConfig.ts';
import type { Category, Offer, Product, StoreData } from '../types/restaurant.ts';

export const RESTAURANT_IMAGES = {
  heroFeast: '/src/assets/images/placeholder-hero.svg',
  interior: '/src/assets/images/placeholder-interior.svg',
  dish1: '/src/assets/images/placeholder-dish-1.svg',
  dish2: '/src/assets/images/placeholder-dish-2.svg',
  dish3: '/src/assets/images/placeholder-dish-3.svg',
  offer: '/src/assets/images/placeholder-offer.svg',
} as const;

export interface MenuJsonPayload {
  categories?: Category[];
  products?: Product[];
  offers?: Offer[];
}

const typedMenu = menuData as MenuJsonPayload;

export const INITIAL_STORE_DATA: StoreData = {
  settings: structuredClone(DEFAULT_WHITE_LABEL_SETTINGS),
  branches: [
    {
      id: 'branch-main',
      nameAr: 'مطعم نموذجي',
      nameEn: 'Demo Restaurant',
      addressAr: 'نموذج تجريبي من تصميم آدم',
      addressEn: 'نموذج تجريبي من تصميم آدم',
      phone: '01157223211',
      hoursAr: 'مواعيد العمل تضاف هنا',
      hoursEn: 'Working hours placeholder',
      hoursConfirmed: true,
      openTime: '00:00',
      closeTime: '23:59',
      is24Hours: true,
      forceClosed: false,
      placeId: '',
      mapsUrl: '',
      directionsUrl: '',
      published: true,
    },
  ],
  categories: (typedMenu.categories || []).filter((c) => c.enabled !== false),
  products: typedMenu.products || [],
  offers: (typedMenu.offers || []).filter((o) => o.active !== false),
  orders: [],
  contactMessages: [],
};
