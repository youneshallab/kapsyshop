export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  materials?: string;
  size?: string;
  price: number;
  primaryColor: ProductColor;
  secondaryColor: ProductColor;
  images: ProductImage[];
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export type PaymentMethod = 'cod' | 'bank_transfer';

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
