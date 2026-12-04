export type PaymentMethod = "UPI" | "Card";

export type OrderItem = {
  id: string | number;
  name: string;
  image: string;
  price: number;
  quantity: number;
};

export type DeliveryAddress = {
  id: string;
  name: string;
  phone: string;
  doorNo: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

export type Order = {
  id: string;
  createdAt: string;
  items: OrderItem[];
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "Demo Paid" | "Pending";
  status: "Confirmed" | "Packed" | "Shipped" | "Delivered";
  address: DeliveryAddress;
};

export function getCustomerEmail(): string | null {
  try {
    const customer = JSON.parse(
      sessionStorage.getItem("silverhub-demo-customer") || "null"
    );

    return typeof customer?.email === "string"
      ? customer.email.trim().toLowerCase() || null
      : null;
  } catch {
    return null;
  }
}

export function getOrders(): Order[] {
  const email = getCustomerEmail();

  if (!email) return [];

  const storageKey = `silverhub-orders-${email}`;
  let saved: unknown;

  try {
    saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch (error) {
    console.error("Unable to read saved customer orders.", error);
    return [];
  }

  if (!Array.isArray(saved)) return [];

  let migrated = false;
  const orders = (saved as Order[]).map((order) => {
    const storedMethod = (order as { paymentMethod: unknown }).paymentMethod;
    const storedStatus = (order as { paymentStatus: unknown }).paymentStatus;
    const isLegacyMethod =
      typeof storedMethod === "string" &&
      /^(?:cod|cash[\s_-]+on[\s_-]+delivery)$/i.test(storedMethod.trim());
    const isLegacyStatus =
      typeof storedStatus === "string" &&
      /^cod$/i.test(storedStatus.trim());

    if (!isLegacyMethod && !isLegacyStatus) return order;

    migrated = true;
    return {
      ...order,
      ...(isLegacyMethod ? { paymentMethod: "UPI" as const } : {}),
      ...(isLegacyStatus ? { paymentStatus: "Pending" as const } : {}),
    };
  });

  if (migrated) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(orders));
    } catch (error) {
      console.error("Unable to migrate saved customer orders.", error);
    }
  }

  return orders;
}

export function saveOrder(order: Order) {
  const email = getCustomerEmail();

  if (!email) {
    throw new Error("Please login to place your order.");
  }

  const orders = getOrders();

  localStorage.setItem(
    `silverhub-orders-${email}`,
    JSON.stringify([order, ...orders])
  );

  window.dispatchEvent(
    new Event("silverhub-orders-changed")
  );
}

export function getSavedAddresses(): DeliveryAddress[] {
  const email = getCustomerEmail();

  if (!email) return [];

  try {
    const addresses = JSON.parse(
      localStorage.getItem(`silverhub-addresses-${email}`) || "[]"
    );

    return Array.isArray(addresses) ? addresses : [];
  } catch {
    return [];
  }
}