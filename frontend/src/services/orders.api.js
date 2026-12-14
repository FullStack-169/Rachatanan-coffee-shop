import { apiRequest } from "./apiClient";

export function fetchDrinks({ signal } = {}) {
  return apiRequest("/drinks", { signal });
}

export function fetchOrders({ signal } = {}) {
  return apiRequest("/orders", { signal });
}

export function submitOrder(draft, { signal } = {}) {
  return apiRequest("/orders", {
    method: "POST",
    body: JSON.stringify(draft),
    signal
  });
}

export function updateOrderStatus(orderId, status, staffKey) {
  return apiRequest(`/orders/${orderId}/status`, {
    method: "PATCH",
    headers: {
      "x-api-key": staffKey
    },
    body: JSON.stringify({ status })
  });
}