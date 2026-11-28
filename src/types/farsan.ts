export type FarsanCategory =
  | 'all'
  | 'gathiya'
  | 'sev'
  | 'kachori'
  | 'fafda'
  | 'special'
  | 'chavanu';

export type SnackMeshType = 'gathiya' | 'sev' | 'kachori' | 'fafda' | 'chavanu';

export type PacketWeight = '250g' | '500g' | '1kg';

export type SignatureKey = 'gathiya' | 'tikha' | 'sev' | 'kachori';

export interface FarsanProduct {
  id: string;
  title: string;
  gujaratiTitle: string;
  subtitle: string;
  category: Exclude<FarsanCategory, 'all'>;
  collectionLabel: string;
  description: string;
  sizesLabel: string;
  availableWeights: PacketWeight[];
  /** Price in whole rupees per packet weight. Leave a weight out until the owner confirms its price. */
  pricesByWeight?: Partial<Record<PacketWeight, number>>;
  featuredInGrid?: boolean;
  cardContainerTone: string;
  hoverRotationClass: string;
  pouchBgHex: string;
  pouchBandHex: string;
  pouchTextHex: string;
  snackColorHex: string;
  snackType: SnackMeshType;
  imageUrl: string;
}

export interface SignatureProductSpec {
  key: SignatureKey;
  productId: string;
  badge: string;
  headline: string;
  description: string;
  panelSurfaceClass: string;
  /** Verified ingredients. Leave undefined until the owner confirms them; the row is hidden meanwhile. */
  ingredientsText?: string;
}

/** A verified customer review. Only real, owner-approved reviews belong in the catalog. */
export interface CustomerTestimonial {
  id: string;
  quote: string;
  author: string;
}

export interface CartItem {
  productId: string;
  title: string;
  size: PacketWeight;
  quantity: number;
  imageUrl: string;
  /** Unit price in whole rupees captured from the catalog; undefined while the price is unconfirmed. */
  unitPriceInr?: number;
}

export interface CategoryChipOption {
  id: FarsanCategory;
  desktopLabel: string;
  mobileLabel: string;
}
