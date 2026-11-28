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
  ingredientsText: string;
}

export interface CartItem {
  productId: string;
  title: string;
  size: PacketWeight;
  quantity: number;
  imageUrl: string;
}

export interface CategoryChipOption {
  id: FarsanCategory;
  desktopLabel: string;
  mobileLabel: string;
}
