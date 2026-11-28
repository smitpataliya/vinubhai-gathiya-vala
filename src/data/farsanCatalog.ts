import bhavnagariGathiyaImg from '@/assets/products/bhavnagari-gathiya.jpg';
import besanSevImg from '@/assets/products/besan-sev.jpg';
import chavanuImg from '@/assets/products/gujarati-chavanu.jpg';
import crispyFafdaImg from '@/assets/products/crispy-fafda.jpg';
import dryKachoriImg from '@/assets/products/dry-kachori.jpg';
import mixedFarsanImg from '@/assets/products/mixed-farsan.png';
import ratlamiSevImg from '@/assets/products/ratlami-sev.jpg';
import tikhaGathiyaImg from '@/assets/products/tikha-gathiya.jpg';
import traditionalGathiyaImg from '@/assets/products/traditional-gathiya.jpg';
import vanelaGathiyaImg from '@/assets/products/vanela-gathiya.jpg';
import crispyGathiyaCloseupImg from '@/assets/editorial/crispy-gathiya-closeup.jpg';
import storyPreparationImg from '@/assets/editorial/story-preparation.png';
import teaTimeBannerImg from '@/assets/editorial/tea-time-banner.jpg';
import { ORDER_CONTACT } from '@/utils/whatsappOrder';
import type {
  CartItem,
  CategoryChipOption,
  FarsanProduct,
  PacketWeight,
  SignatureKey,
  SignatureProductSpec,
} from '@/types/farsan';

export const BRAND_INFO = {
  englishName: 'Vinubhai Gathiya Vala',
  gujaratiName: 'વિનુભાઈ ગાંઠિયાવાળા',
  locationDesktop: 'વિનુભાઈ ગાંઠિયાવાળા • જામનગર',
  locationMobile: 'જામનગર • ગુજરાત',
  cityRegion: 'Jamnagar, Gujarat, India',
  shopAddress: 'Mandavi Tower Road, Near Central Bank, Kadiawad, Jamnagar, Gujarat 361006',
  heroPillLocation: 'Jamnagar, Gujarat',
  heroPillGujarati: '• અસલ ગુજરાતી ફરસાણ',
  mobileHeroGujarati: 'જામનગરનો અસલ સ્વાદ',
  pricePlaceholder: 'Price on Request',
  orderPhoneDisplay: ORDER_CONTACT.displayPhone,
} as const;

export const EDITORIAL_IMAGES = {
  storyPreparation: storyPreparationImg,
  crispyGathiyaCloseup: crispyGathiyaCloseupImg,
  teaTimeDesktop: teaTimeBannerImg,
  teaTimeMobile: teaTimeBannerImg,
} as const;

export const FARSAN_PRODUCTS: FarsanProduct[] = [
  {
    id: 'gathiya',
    title: 'Traditional Gathiya',
    gujaratiTitle: 'અસલ ગાંઠિયા',
    subtitle: 'Crisp golden besan • 250g / 500g / 1kg',
    category: 'gathiya',
    collectionLabel: 'Gathiya Collection',
    description:
      'Light, crisp, golden besan gathiya seasoned with traditional ajwain and black pepper.',
    sizesLabel: 'Available Sizes: 250g • 500g • 1kg',
    availableWeights: ['250g', '500g', '1kg'],
    featuredInGrid: true,
    cardContainerTone: 'bg-tertiary-container',
    hoverRotationClass: 'group-hover:-rotate-2',
    pouchBgHex: '#E97927',
    pouchBandHex: '#FFF5E8',
    pouchTextHex: '#35231C',
    snackColorHex: '#F4B942',
    snackType: 'gathiya',
    imageUrl: traditionalGathiyaImg,
  },
  {
    id: 'tikha-gathiya',
    title: 'Tikha Gathiya',
    gujaratiTitle: 'તીખા ગાંઠિયા',
    subtitle: 'Spiced red chilli crunch • 250g / 500g',
    category: 'gathiya',
    collectionLabel: 'Gathiya Collection',
    description: 'Fiery red-chilli and spice-kissed crisp gathiya with bold Jamnagar warmth.',
    sizesLabel: 'Sizes: 250g • 500g',
    availableWeights: ['250g', '500g'],
    cardContainerTone: 'bg-secondary-container',
    hoverRotationClass: 'group-hover:rotate-2',
    pouchBgHex: '#781F2B',
    pouchBandHex: '#E97927',
    pouchTextHex: '#FFF9F1',
    snackColorHex: '#D95B26',
    snackType: 'gathiya',
    imageUrl: tikhaGathiyaImg,
  },
  {
    id: 'vanela-gathiya',
    title: 'Vanela Gathiya',
    gujaratiTitle: 'વણેલા ગાંઠિયા',
    subtitle: 'Hand-rolled heritage • 250g / 500g',
    category: 'gathiya',
    collectionLabel: 'Gathiya Collection',
    description: 'Hand-rolled soft-crisp gathiya strands prized for morning tea rituals.',
    sizesLabel: 'Sizes: 250g • 500g',
    availableWeights: ['250g', '500g'],
    cardContainerTone: 'bg-surface-container',
    hoverRotationClass: 'group-hover:-rotate-2',
    pouchBgHex: '#FFF9F1',
    pouchBandHex: '#781F2B',
    pouchTextHex: '#35231C',
    snackColorHex: '#E8A838',
    snackType: 'gathiya',
    imageUrl: vanelaGathiyaImg,
  },
  {
    id: 'sev',
    title: 'Crispy Besan Sev',
    gujaratiTitle: 'બેસન સેવ',
    subtitle: 'Golden delicate strands • 250g / 500g',
    category: 'sev',
    collectionLabel: 'Sev Collection',
    description: 'Delicate, golden sev strands with a gentle crunch for snacking and chaat.',
    sizesLabel: 'Sizes: 250g • 500g',
    availableWeights: ['250g', '500g'],
    cardContainerTone: 'bg-tertiary-container',
    hoverRotationClass: 'group-hover:rotate-2',
    pouchBgHex: '#F4B942',
    pouchBandHex: '#FFF5E8',
    pouchTextHex: '#35231C',
    snackColorHex: '#F2C14E',
    snackType: 'sev',
    imageUrl: besanSevImg,
  },
  {
    id: 'kachori',
    title: 'Dry Masala Kachori',
    gujaratiTitle: 'ડ્રાય કચોરી',
    subtitle: 'Flaky spiced bites • 250g / 500g',
    category: 'kachori',
    collectionLabel: 'Kachori Collection',
    description: 'Flaky golden mini kachoris filled with sweet-spicy traditional masala.',
    sizesLabel: 'Sizes: 250g • 500g',
    availableWeights: ['250g', '500g'],
    cardContainerTone: 'bg-primary-container',
    hoverRotationClass: 'group-hover:-rotate-2',
    pouchBgHex: '#E97927',
    pouchBandHex: '#35231C',
    pouchTextHex: '#FFF9F1',
    snackColorHex: '#B8652B',
    snackType: 'kachori',
    imageUrl: dryKachoriImg,
  },
  {
    id: 'fafda',
    title: 'Crispy Fafda',
    gujaratiTitle: 'ક્રિસ્પી ફાફડા',
    subtitle: 'Long golden ribbons • 250g / 500g',
    category: 'fafda',
    collectionLabel: 'Fafda Collection',
    description: "Long, crisp, golden ribbons of seasoned besan—Gujarat's beloved classic.",
    sizesLabel: 'Sizes: 250g • 500g',
    availableWeights: ['250g', '500g'],
    cardContainerTone: 'bg-tertiary-container',
    hoverRotationClass: 'group-hover:rotate-2',
    pouchBgHex: '#F4B942',
    pouchBandHex: '#781F2B',
    pouchTextHex: '#35231C',
    snackColorHex: '#F6CA5E',
    snackType: 'fafda',
    imageUrl: crispyFafdaImg,
  },
  {
    id: 'chavanu',
    title: 'Gujarati Chavanu',
    gujaratiTitle: 'ગુજરાતી ચવાણું',
    subtitle: 'Sweet-tangy medley • 250g / 500g',
    category: 'chavanu',
    collectionLabel: 'Mixture & Chavanu',
    description: 'A balanced medley of sev, gathiya, roasted peanuts, and sweet-tangy spices.',
    sizesLabel: 'Sizes: 250g • 500g',
    availableWeights: ['250g', '500g'],
    cardContainerTone: 'bg-secondary-container',
    hoverRotationClass: 'group-hover:-rotate-2',
    pouchBgHex: '#88766B',
    pouchBandHex: '#E97927',
    pouchTextHex: '#FFF9F1',
    snackColorHex: '#D48335',
    snackType: 'chavanu',
    imageUrl: chavanuImg,
  },
  {
    id: 'mixed-farsan',
    title: 'Mixed Farsan',
    gujaratiTitle: 'મિક્સ ફરસાણ',
    subtitle: 'Assorted classics • 250g / 500g / 1kg',
    category: 'special',
    collectionLabel: 'Special Gujarati Farsan',
    description: 'An abundant assortment of crisp Gujarati favourites crafted for sharing.',
    sizesLabel: 'Sizes: 250g • 500g • 1kg',
    availableWeights: ['250g', '500g', '1kg'],
    cardContainerTone: 'bg-surface-container',
    hoverRotationClass: 'group-hover:rotate-2',
    pouchBgHex: '#35231C',
    pouchBandHex: '#F4B942',
    pouchTextHex: '#FFF9F1',
    snackColorHex: '#E7A73C',
    snackType: 'chavanu',
    imageUrl: mixedFarsanImg,
  },
  {
    id: 'bhavnagari',
    title: 'Bhavnagari Gathiya',
    gujaratiTitle: 'ભાવનગરી ગાંઠિયા',
    subtitle: 'Plump & mild crunch • 250g / 500g',
    category: 'gathiya',
    collectionLabel: 'Gathiya Collection',
    description: 'Plump, mild, melt-in-mouth gathiya ideal for every age.',
    sizesLabel: 'Sizes: 250g • 500g',
    availableWeights: ['250g', '500g'],
    cardContainerTone: 'bg-surface-container',
    hoverRotationClass: 'group-hover:-rotate-2',
    pouchBgHex: '#FFEED8',
    pouchBandHex: '#E97927',
    pouchTextHex: '#35231C',
    snackColorHex: '#F0BC4D',
    snackType: 'gathiya',
    imageUrl: bhavnagariGathiyaImg,
  },
  {
    id: 'ratlami-sev',
    title: 'Ratlami Sev',
    gujaratiTitle: 'રતલામી સેવ',
    subtitle: 'Clove & pepper spiced • 250g / 500g',
    category: 'sev',
    collectionLabel: 'Sev Collection',
    description: 'Clove and black-pepper spiced crisp sev with rich savoury aroma.',
    sizesLabel: 'Sizes: 250g • 500g',
    availableWeights: ['250g', '500g'],
    cardContainerTone: 'bg-primary-container',
    hoverRotationClass: 'group-hover:rotate-2',
    pouchBgHex: '#781F2B',
    pouchBandHex: '#F4B942',
    pouchTextHex: '#FFF9F1',
    snackColorHex: '#C97B2C',
    snackType: 'sev',
    imageUrl: ratlamiSevImg,
  },
];

// Order of 10 pouches in the interactive 3D Hero Carousel
export const HERO_CAROUSEL_PRODUCT_IDS: string[] = [
  'gathiya',
  'tikha-gathiya',
  'sev',
  'kachori',
  'fafda',
  'vanela-gathiya',
  'bhavnagari',
  'ratlami-sev',
  'chavanu',
  'mixed-farsan',
];

// 8 cards shown in the Explore Our Farshan grid
export const DISCOVERY_GRID_PRODUCT_IDS: string[] = [
  'gathiya',
  'tikha-gathiya',
  'vanela-gathiya',
  'sev',
  'kachori',
  'fafda',
  'chavanu',
  'mixed-farsan',
];

// 6 cards shown in the Crowd Favourites carousel
export const BEST_SELLER_PRODUCT_IDS: string[] = [
  'gathiya',
  'tikha-gathiya',
  'sev',
  'kachori',
  'fafda',
  'mixed-farsan',
];

export const CATEGORY_CHIPS: CategoryChipOption[] = [
  { id: 'all', desktopLabel: 'All Varieties', mobileLabel: 'All' },
  { id: 'gathiya', desktopLabel: 'Gathiya Collection', mobileLabel: 'Gathiya' },
  { id: 'sev', desktopLabel: 'Sev Collection', mobileLabel: 'Sev' },
  { id: 'kachori', desktopLabel: 'Kachori Collection', mobileLabel: 'Kachori' },
  { id: 'fafda', desktopLabel: 'Fafda Collection', mobileLabel: 'Fafda' },
  { id: 'special', desktopLabel: 'Special Gujarati Farsan', mobileLabel: 'Special Farsan' },
  { id: 'chavanu', desktopLabel: 'Mixture & Chavanu', mobileLabel: 'Chavanu' },
];

export const SIGNATURE_PRODUCTS: Record<SignatureKey, SignatureProductSpec> = {
  gathiya: {
    key: 'gathiya',
    productId: 'gathiya',
    badge: 'Traditional Gathiya',
    headline: 'THE CRUNCH THAT FEELS LIKE HOME',
    description:
      'Experience the familiar taste of traditional Gujarati gathiya, a timeless snack for tea-time and everyday cravings.',
    panelSurfaceClass: 'bg-tertiary-container',
    ingredientsText: 'Ingredients placeholder (Besan, Edible Oil, Ajwain, Black Pepper, Salt)',
  },
  tikha: {
    key: 'tikha',
    productId: 'tikha-gathiya',
    badge: 'Tikha Gathiya',
    headline: 'BOLD SPICE. UNMISTAKABLE CRISP.',
    description:
      'Seasoned with vibrant chilli and warm spices for those who love an energetic, flavour-packed crunch.',
    panelSurfaceClass: 'bg-secondary-container',
    ingredientsText: 'Ingredients placeholder (Besan, Red Chilli, Spices, Edible Oil)',
  },
  sev: {
    key: 'sev',
    productId: 'sev',
    badge: 'Sev',
    headline: 'DELICATE GOLDEN STRANDS FOR EVERY BOWL.',
    description:
      'Fine, airy besan sev crafted to enjoy on its own or sprinkled over your favourite Gujarati snacks.',
    panelSurfaceClass: 'bg-surface-container',
    ingredientsText: 'Ingredients placeholder (Fine Besan, Turmeric, Edible Oil, Salt)',
  },
  kachori: {
    key: 'kachori',
    productId: 'kachori',
    badge: 'Kachori',
    headline: 'CRISP SHELL. HEARTY MASALA INSIDE.',
    description:
      'Bite-sized dry kachoris packed with aromatic sweet and tangy Gujarati spices for effortless sharing.',
    panelSurfaceClass: 'bg-primary-container',
    ingredientsText: 'Ingredients placeholder (Refined Flour, Moong Dal, Spices, Sugar)',
  },
};

export const SIGNATURE_WEIGHTS: PacketWeight[] = ['250g', '500g', '1kg'];

export const INITIAL_CART_ITEMS: CartItem[] = [
  {
    productId: 'gathiya',
    title: 'Traditional Gathiya',
    size: '500g',
    quantity: 1,
    imageUrl: FARSAN_PRODUCTS[0].imageUrl,
  },
  {
    productId: 'kachori',
    title: 'Dry Masala Kachori',
    size: '250g',
    quantity: 1,
    imageUrl: FARSAN_PRODUCTS[4].imageUrl,
  },
];

export const QUALITY_PILLARS = [
  {
    number: '01',
    icon: 'temple_hindu',
    title: 'Traditional Flavours',
    description: 'Celebrate the familiar flavours of Gujarati farsan.',
  },
  {
    number: '02',
    icon: 'emoji_food_beverage',
    desktopTitle: 'Snack-Time Favourites',
    mobileTitle: 'Everyday Favourites',
    description: 'Discover snacks for tea-time, family gatherings and everyday cravings.',
  },
  {
    number: '03',
    icon: 'diversity_3',
    title: 'Made for Sharing',
    description: 'Bring home your favourite snacks and share them with everyone.',
  },
] as const;

export const TESTIMONIAL_PLACEHOLDERS = [
  {
    id: 'review-1',
    desktopQuote:
      'Review placeholder — space for verified customer feedback on Traditional Gathiya and tea-time freshness.',
    mobileQuote: 'Review placeholder — space for verified customer feedback on Jamnagar gathiya.',
    author: 'Customer Name Placeholder',
  },
  {
    id: 'review-2',
    desktopQuote:
      'Review placeholder — space for verified customer feedback on Jamnagar flavours and family sharing packs.',
    mobileQuote: 'Review placeholder — space for verified customer feedback on tea-time snacks.',
    author: 'Customer Name Placeholder',
  },
  {
    id: 'review-3',
    desktopQuote:
      'Review placeholder — space for verified customer feedback on crispness and packaging quality.',
    mobileQuote:
      'Review placeholder — space for verified customer feedback on crispness and packaging quality.',
    author: 'Customer Name Placeholder',
    hideOnMobile: true,
  },
] as const;

/** Look up a farsan product by its identifier, returning undefined when absent. */
export function findProductById(productId: string): FarsanProduct | undefined {
  return FARSAN_PRODUCTS.find((productItem) => productItem.id === productId);
}
