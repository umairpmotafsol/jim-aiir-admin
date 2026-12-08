/* Response shapes of jim-aiir-backend's admin endpoints. */

export type Paged<T> = { items: T[]; total: number; page: number; totalPages: number };

export type Role = "customer" | "vendor" | "admin";

export type Address = {
  firstName: string;
  lastName: string;
  company?: string;
  country: string;
  address1: string;
  address2?: string;
  city: string;
  county?: string;
  postcode: string;
  phone?: string;
};

export type Account = {
  id: string;
  email: string;
  username: string | null;
  firstName: string;
  lastName: string;
  displayName: string;
  role: Role;
  vendorSlug?: string;
  storeName?: string;
  status: string;
};

export type AdminUser = Account & {
  accountStatus: "active" | "suspended";
  createdAt: string;
  lastLoginAt?: string;
};

// ---------- orders ----------

export const ORDER_STATUSES = ["pending", "processing", "completed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type OrderLine = {
  productId: number;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  image: string | null;
  vendor: string | null;
  total: number;
};

export type Order = {
  id: string;
  number: number;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  customerId: string | null;
  email: string;
  phone: string;
  billing: Address;
  shipping: Address;
  notes: string;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  shippingMethod: string;
  shippingTotal: number;
  total: number;
  currency: string;
  paymentMethod: string;
  vendorOrders: { vendor: string | null; status: OrderStatus; subtotal: number; updatedAt: string }[];
  history: { status: OrderStatus; vendor?: string | null; by: string; note?: string; at: string }[];
};

// ---------- catalogue ----------

export const PRODUCT_STATUSES = ["published", "pending", "draft", "rejected"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export type ProductImage = { src: string; thumb: string; alt: string };

export type Product = {
  id: number;
  slug: string;
  name: string;
  type: string;
  description: string[];
  shortDescription: string[];
  regularPrice: number;
  salePrice: number | null;
  price: number;
  onSale: boolean;
  images: ProductImage[];
  categories: string[];
  tags: string[];
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stock: number | null;
  soldIndividually: boolean;
  purchasable: boolean;
  groupedProducts: number[];
  vendor: string | null;
  status: ProductStatus;
  statusReason: string | null;
  totalSales: number;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  parent: string | null;
  description: string;
  image: string | null;
  count: number;
  children: Category[];
};

// ---------- stores ----------

export const VENDOR_STATUSES = ["pending", "active", "suspended", "rejected"] as const;
export type VendorStatus = (typeof VENDOR_STATUSES)[number];

export type Store = {
  slug: string;
  name: string;
  email: string;
  phone: string;
  address: Partial<Address> | null;
  formattedAddress: string;
  about: string;
  policies: { shipping: string; refund: string; cancellation: string };
  privacy: { showEmail: boolean; showPhone: boolean; showAddress: boolean };
  logo: string | null;
  banner: string | null;
  aiir: string;
  status: VendorStatus;
  statusReason: string | null;
  approvedAt: string | null;
  rating: number;
  reviewCount: number;
  owner: string | null;
  createdAt: string;
  updatedAt: string;
};

// ---------- community ----------

export const MODERATION = ["pending", "approved", "rejected"] as const;
export type Moderation = (typeof MODERATION)[number];

export type Review = {
  id: string;
  productId: number;
  productName: string;
  productSlug: string | null;
  author: string;
  email: string;
  rating: number;
  date: string;
  text: string;
  verified: boolean;
  vendor: string | null;
  status: Moderation;
  createdAt: string;
};

export type Comment = {
  id: string;
  post: string;
  postTitle: string | null;
  author: string;
  email: string;
  website?: string;
  date: string;
  text: string;
  status: Moderation;
  createdAt: string;
};

export const INQUIRY_STATUSES = ["open", "answered", "closed"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type Inquiry = {
  id: string;
  productId: number;
  productName: string;
  productSlug: string;
  vendor: string | null;
  name: string;
  email: string;
  message: string;
  status: InquiryStatus;
  reply: string | null;
  repliedAt: string | null;
  public: boolean;
  createdAt: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type Subscriber = { email: string; subscribedAt: string };

// ---------- content & sales ----------

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  image: string | null;
  category: string;
  author: string;
  status: "published" | "draft";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Coupon = {
  code: string;
  type: "percent" | "fixed";
  amount: number;
  description: string;
  active: boolean;
  minSubtotal: number;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  createdAt: string;
};

export type ShippingMethod = { id: string; label: string; cost: number; minSubtotal: number; enabled: boolean };
export type PaymentMethod = { id: string; label: string; description: string; enabled: boolean };

export type Settings = {
  currency: string;
  shippingMethods: ShippingMethod[];
  paymentMethods: PaymentMethod[];
  requireVendorApproval: boolean;
  requireProductApproval: boolean;
  moderateReviews: boolean;
  moderateComments: boolean;
};

export type Stats = {
  products: Partial<Record<ProductStatus, number>>;
  orders: { orders: number; byStatus: Partial<Record<OrderStatus, number>>; revenue: number };
  customers: number;
  queues: {
    pendingVendors: number;
    pendingProducts: number;
    pendingReviews: number;
    pendingComments: number;
    openInquiries: number;
    unreadMessages: number;
  };
  recentOrders: Order[];
};

export type SalesDay = { date: string; orders: number; revenue: number };
