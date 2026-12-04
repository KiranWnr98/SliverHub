import type { Product } from '../types';

export type OrderStatus =
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';

export interface MockOrderItem {
  id: number;
  name: string;
  image: string;
  quantity: number;
  price: number;
}

export interface MockOrder {
  id: string;
  customer: string;
  email: string;
  phone: string;
  date: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  address: string;
  city: string;
  pincode: string;
  items: MockOrderItem[];
  shipping: number;
  trackingId?: string;
  estimatedDelivery?: string;
}

export const MOCK_ORDERS_STORAGE_KEY = 'silverhub-admin-orders';

export const mockOrders: MockOrder[] = [
  {
    id: 'SH-1048',
    customer: 'Ananya Mehta',
    email: 'ananya.mehta@example.com',
    phone: '+91 98765 43210',
    date: '2026-11-18T10:24:00',
    paymentMethod: 'Online (UPI)',
    paymentStatus: 'Paid',
    status: 'Processing',
    address: '4-12-56, Suryanagar',
    city: 'Kakinada, Andhra Pradesh',
    pincode: '533001',
    shipping: 0,
    items: [
      { id: 1, name: 'Traditional Silver Kada', image: '/images/traditional-silver-jhumkas.png', quantity: 1, price: 2199 },
      { id: 2, name: 'Classic Silver Ring', image: '/images/elegant-silver-ring.png', quantity: 1, price: 899 },
      { id: 3, name: 'Pearl Silver Earrings', image: '/images/traditional-silver-jhumkas.png', quantity: 1, price: 1201 },
    ],
  },
  {
    id: 'SH-1047',
    customer: 'Rohit Kumar',
    email: 'rohit.kumar@example.com',
    phone: '+91 98765 12345',
    date: '2026-11-17T18:42:00',
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    status: 'Shipped',
    address: '12 Lake View Road',
    city: 'Visakhapatnam, Andhra Pradesh',
    pincode: '530001',
    shipping: 0,
    items: [
      { id: 4, name: 'Elegant Silver Ring', image: '/images/elegant-silver-ring.png', quantity: 1, price: 2499 },
    ],
  },
  {
    id: 'SH-1046',
    customer: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    phone: '+91 91234 56780',
    date: '2026-11-17T14:15:00',
    paymentMethod: 'UPI',
    paymentStatus: 'Pending',
    status: 'Processing',
    address: '8 Green Park',
    city: 'Vijayawada, Andhra Pradesh',
    pincode: '520010',
    shipping: 0,
    items: [
      { id: 5, name: 'Silver Anklet', image: '/images/signup-pendant.png', quantity: 1, price: 1999 },
      { id: 6, name: 'Silver Pendant', image: '/images/signup-pendant.png', quantity: 1, price: 1999 },
    ],
  },
  {
    id: 'SH-1045',
    customer: 'Vikram Reddy',
    email: 'vikram.reddy@example.com',
    phone: '+91 99887 76655',
    date: '2026-11-16T20:20:00',
    paymentMethod: 'Online (UPI)',
    paymentStatus: 'Paid',
    status: 'Delivered',
    address: '22 MG Road',
    city: 'Rajahmundry, Andhra Pradesh',
    pincode: '533101',
    shipping: 0,
    items: [
      { id: 7, name: 'Silver Kada', image: '/images/traditional-silver-jhumkas.png', quantity: 1, price: 1899 },
    ],
  },
  {
    id: 'SH-1044',
    customer: 'Meera Iyer',
    email: 'meera.iyer@example.com',
    phone: '+91 98760 11223',
    date: '2026-11-16T11:05:00',
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    status: 'Delivered',
    address: '16 Palm Street',
    city: 'Chennai, Tamil Nadu',
    pincode: '600018',
    shipping: 0,
    items: [
      { id: 8, name: 'Silver Chain', image: '/images/signup-pendant.png', quantity: 1, price: 2499 },
      { id: 9, name: 'Silver Ring', image: '/images/elegant-silver-ring.png', quantity: 1, price: 1799 },
      { id: 10, name: 'Silver Studs', image: '/images/traditional-silver-jhumkas.png', quantity: 1, price: 1600 },
      { id: 11, name: 'Silver Bracelet', image: '/images/signup-pendant.png', quantity: 1, price: 1601 },
    ],
  },
  {
    id: 'SH-1043',
    customer: 'Arjun Naik',
    email: 'arjun.naik@example.com',
    phone: '+91 90000 12345',
    date: '2026-11-15T17:18:00',
    paymentMethod: 'UPI',
    paymentStatus: 'Failed',
    status: 'Cancelled',
    address: '5 Station Road',
    city: 'Eluru, Andhra Pradesh',
    pincode: '534001',
    shipping: 0,
    items: [
      { id: 12, name: 'Silver Pendant', image: '/images/signup-pendant.png', quantity: 1, price: 999 },
    ],
  },
  {
    id: 'SH-1042',
    customer: 'Sravani Das',
    email: 'sravani.das@example.com',
    phone: '+91 90123 45678',
    date: '2026-11-14T15:10:00',
    paymentMethod: 'Online (UPI)',
    paymentStatus: 'Refunded',
    status: 'Returned',
    address: '31 Jubilee Hills',
    city: 'Hyderabad, Telangana',
    pincode: '500033',
    shipping: 0,
    items: [
      { id: 13, name: 'Silver Earrings', image: '/images/traditional-silver-jhumkas.png', quantity: 1, price: 1499 },
      { id: 14, name: 'Silver Ring', image: '/images/elegant-silver-ring.png', quantity: 1, price: 1499 },
    ],
  },
  {
    id: 'SH-1041',
    customer: 'Karthik Rao',
    email: 'karthik.rao@example.com',
    phone: '+91 98888 77665',
    date: '2026-11-14T10:02:00',
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    status: 'Delivered',
    address: '9 Beach Road',
    city: 'Kakinada, Andhra Pradesh',
    pincode: '533003',
    shipping: 0,
    items: [
      { id: 15, name: 'Classic Silver Ring', image: '/images/elegant-silver-ring.png', quantity: 1, price: 1299 },
    ],
  },
];

export function getStoredMockOrders(): MockOrder[] {
  let saved: string | null;
  let parsed: unknown;

  try {
    saved = localStorage.getItem(MOCK_ORDERS_STORAGE_KEY);
    if (!saved) return mockOrders;
    parsed = JSON.parse(saved);
  } catch (error) {
    console.error('Unable to read saved SilverHub demo orders.', error);
    return mockOrders;
  }

  if (!Array.isArray(parsed)) return mockOrders;

  let migrated = false;
  const orders = (parsed as MockOrder[]).map((order) => {
    const storedMethod = (order as { paymentMethod: unknown }).paymentMethod;
    const storedStatus = (order as { paymentStatus: unknown }).paymentStatus;
    const hasLegacyMethod =
      typeof storedMethod === 'string' &&
      /^(?:cod|cash[\s_-]+on[\s_-]+delivery)$/i.test(storedMethod.trim());
    const hasLegacyStatus =
      typeof storedStatus === 'string' &&
      /^cod$/i.test(storedStatus.trim());

    if (!hasLegacyMethod && !hasLegacyStatus) return order;

    migrated = true;
    return {
      ...order,
      ...(hasLegacyMethod ? { paymentMethod: 'UPI' } : {}),
      ...(hasLegacyStatus ? { paymentStatus: 'Pending' as const } : {}),
    };
  });

  if (migrated) {
    try {
      localStorage.setItem(
        MOCK_ORDERS_STORAGE_KEY,
        JSON.stringify(orders),
      );
    } catch (error) {
      console.error('Unable to migrate saved SilverHub demo orders.', error);
    }
  }

  return orders;
}

export function getMockOrderTotal(order: MockOrder): number {
  return order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  ) + order.shipping;
}

export function getLatestMockOrders(
  orders: MockOrder[],
  limit: number,
): MockOrder[] {
  return [...orders]
    .sort(
      (left, right) =>
        new Date(right.date).getTime() - new Date(left.date).getTime(),
    )
    .slice(0, limit);
}

export const mockBestSellerUnitsBySku: Readonly<Record<string, number>> = {
  'SH-0001': 82,
  'SH-0002': 67,
  'SH-0003': 54,
  'SH-0004': 43,
  'SH-0005': 36,
  'SH-0006': 28,
  'SH-0007': 22,
  'SH-0008': 16,
  'SH-0009': 48,
  'SH-0010': 44,
};

export function getTopBestSellingProducts(products: Product[]) {
  return products
    .filter(
      (product) =>
        !product.isDeleted && !product.isHidden && !product.scheduledDeletionAt,
    )
    .flatMap((product) => {
      const sku =
        product.sku?.trim() || `SH-${String(product.id).padStart(4, '0')}`;
      if (!Object.prototype.hasOwnProperty.call(mockBestSellerUnitsBySku, sku)) {
        return [];
      }

      return [{ product, sku, sold: mockBestSellerUnitsBySku[sku] }];
    })
    .sort((left, right) => right.sold - left.sold)
    .slice(0, 5);
}
