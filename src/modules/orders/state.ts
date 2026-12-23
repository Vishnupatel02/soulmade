export type OrderStatus =
  | "pending_payment"
  | "cod_pending"
  | "paid"
  | "processing"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Awaiting payment",
  cod_pending: "COD pending confirmation",
  paid: "Paid",
  processing: "Processing",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const ORDER_STATUS_TONES: Record<
  OrderStatus,
  "neutral" | "success" | "warn" | "danger" | "indigo"
> = {
  pending_payment: "warn",
  cod_pending: "warn",
  paid: "success",
  processing: "indigo",
  packed: "indigo",
  shipped: "indigo",
  delivered: "success",
  cancelled: "danger",
  refunded: "danger",
};

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["paid", "cancelled"],
  cod_pending: ["processing", "paid", "cancelled"],
  paid: ["processing", "refunded"],
  processing: ["packed", "cancelled", "refunded"],
  packed: ["shipped", "cancelled", "refunded"],
  shipped: ["delivered", "refunded"],
  delivered: ["refunded"],
  cancelled: ["refunded"],
  refunded: [],
};

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (from === to) return false;
  return ALLOWED_ORDER_TRANSITIONS[from].includes(to);
}
