export type Language = 'ar' | 'en';

export type OrderStatus =
  | 'received'
  | 'preparing'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled';

export type OrderFulfillmentType = 'delivery' | 'pickup';

export type PaymentMethod = 'cash';

export interface ProductExtra {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
}

export interface ProductSize {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
}

export interface RemovableIngredient {
  id: string;
  nameAr: string;
  nameEn: string;
}

export interface Category {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  order: number;
  enabled: boolean;
  isExpandablePlaceholder?: boolean;
  imageUrl?: string;
}

export interface Product {
  id: string;
  categoryId: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number;
  priceApproved: boolean;
  available: boolean;
  featured: boolean;
  imageUrl: string;
  imagePosition?: string;
  extras: ProductExtra[];
  sizes: ProductSize[];
  removableIngredients?: RemovableIngredient[];
  createdAt: string;
}

export interface Offer {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number;
  offerType: 'featured' | 'combo' | 'family';
  startDate: string;
  endDate: string;
  active: boolean;
  imageUrl: string;
  itemsSummaryAr: string;
  itemsSummaryEn: string;
}

export interface Branch {
  id: string;
  nameAr: string;
  nameEn: string;
  addressAr: string;
  addressEn: string;
  phone: string;
  hoursAr: string;
  hoursEn: string;
  hoursConfirmed: boolean;
  openTime?: string;
  closeTime?: string;
  is24Hours?: boolean;
  forceClosed?: boolean;
  placeId?: string;
  mapsUrl: string;
  directionsUrl?: string;
  published: boolean;
}

export interface ThemeColors {
  primary: string;
  accent: string;
  gold: string;
  cream: string;
}

export interface TestimonialItem {
  id: string;
  nameAr: string;
  nameEn: string;
  areaAr: string;
  areaEn: string;
  rating: number;
  commentAr: string;
  commentEn: string;
}

export interface FaqItem {
  id: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
}

export interface RestaurantSettings {
  brandNameAr: string;
  brandNameEn: string;
  taglineAr: string;
  taglineEn: string;
  logoUrl: string;
  currencyAr: string;
  currencyEn: string;
  themeColors: ThemeColors;
  phone: string;
  whatsappNumber: string;
  whatsappVerified: boolean;
  announcementAr: string;
  announcementEn: string;
  workingHoursConfirmed: boolean;
  workingHoursAr: string;
  workingHoursEn: string;
  openTime: string;
  closeTime: string;
  is24Hours: boolean;
  forceClosed: boolean;
  deliveryEnabled: boolean;
  deliveryNotesAr: string;
  deliveryNotesEn: string;
  englishEnabled: boolean;
  socialLinks: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
  content: {
    heroHeadlineAr: string;
    heroHeadlineEn: string;
    heroDescAr: string;
    heroDescEn: string;
    aboutTitleAr: string;
    aboutTitleEn: string;
    aboutStoryAr: string;
    aboutStoryEn: string;
  };
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  nameAr: string;
  nameEn: string;
  imageUrl: string;
  basePrice: number;
  selectedSize: ProductSize | null;
  selectedExtras: ProductExtra[];
  removedIngredients: RemovableIngredient[];
  quantity: number;
  notes: string;
}

export interface OrderItem {
  productId: string;
  nameAr: string;
  nameEn: string;
  unitPrice: number;
  quantity: number;
  selectedSizeNameAr?: string;
  selectedSizeNameEn?: string;
  selectedExtras: ProductExtra[];
  removedIngredients?: RemovableIngredient[];
  notes: string;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  branchId: string;
  branchNameAr: string;
  branchNameEn?: string;
  fulfillmentType: OrderFulfillmentType;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  status: OrderStatus;
  cancelReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface StoreData {
  categories: Category[];
  products: Product[];
  offers: Offer[];
  branches: Branch[];
  settings: RestaurantSettings;
  orders: Order[];
  contactMessages: ContactMessage[];
}
