export interface ProductColor {
  name: string;
  nameEn?: string;
  nameAr?: string;
  hex: string;
}

export interface ProductColorVariant {
  id: string;
  nameFr: string;
  nameEn: string;
  nameAr: string;
  hex: string;
  secondaryHex?: string | null;
  sortOrder: number;
}

export interface ProductImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  colorVariantId?: string | null;
}

export interface Category {
  id: string;
  slug: string;
  parentId: string | null;
  nameFr: string;
  nameEn: string;
  nameAr: string;
  sortOrder: number;
  isActive: boolean;
}

export interface FilterOption {
  id: string;
  groupId: string;
  slug: string;
  labelFr: string;
  labelEn: string;
  labelAr: string;
  colorHex?: string | null;
  sortOrder: number;
}

export interface FilterGroup {
  id: string;
  slug: string;
  nameFr: string;
  nameEn: string;
  nameAr: string;
  displayType: 'pills' | 'color';
  sortOrder: number;
  isActive: boolean;
  options: FilterOption[];
}

export interface Product {
  id: string;
  name: string;
  nameEn?: string;
  nameAr?: string;
  category: string;
  categoryId?: string | null;
  description: string;
  descriptionEn?: string;
  descriptionAr?: string;
  materials?: string;
  materialsEn?: string;
  materialsAr?: string;
  size?: string;
  sizeEn?: string;
  sizeAr?: string;
  price: number;
  stock: number;
  primaryColor: ProductColor;
  secondaryColor: ProductColor;
  colorVariants: ProductColorVariant[];
  images: ProductImage[];
  filterOptionIds: string[];
}

export interface CartItem {
  /** Unique cart line key (e.g. "42" or "42::variant-uuid") */
  id: string;
  /** Underlying numeric product id as string */
  productId?: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  selectedColor?: string;
}

export type PaymentMethod = 'cod' | 'bank_transfer';

export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderFormInput {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  comment?: string;
}

export interface OrderPayload extends OrderFormInput {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: 'new' | 'pending' | 'delivered';
}

export interface TrackedOrderItem {
  id: string;
  product_id: number | null;
  product_name: string;
  product_image: string;
  selected_color?: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface TrackedOrder {
  order_number: string;
  tracking_code: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  subtotal: number;
  shipping: number;
  total: number;
  carrier_name: string;
  tracking_url: string;
  created_at: string;
  updated_at: string;
  shipped_at: string | null;
  delivered_at: string | null;
  is_owner: boolean;
  items: TrackedOrderItem[];
}

export interface CustomerOrder {
  id: string;
  order_number: string;
  tracking_code: string;
  full_name: string;
  phone: string;
  city: string;
  address: string;
  comment: string;
  payment_method: PaymentMethod;
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  carrier_name: string;
  tracking_url: string;
  created_at: string;
  shipped_at: string | null;
  delivered_at: string | null;
  order_items: TrackedOrderItem[];
}

export interface CustomerProfile {
  full_name: string;
  phone: string;
  city: string;
  address: string;
}
