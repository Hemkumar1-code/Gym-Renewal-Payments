
const API_URL = "http://127.0.0.1:8000";

export interface PaymentData {
  id: number;
  member_id: number;
  plan: string;
  total_fee: number;
  amount_paid: number;
  outstanding: number;
  payment_date: string;
  method: string;
  status: string;
}

export interface CreatePaymentData {
  member_id: number;
  plan: string;
  total_fee: number;
  amount_paid: number;
  outstanding: number;
  payment_date: string;
  method: string;
  status: string;
}

export async function getPayments(): Promise<PaymentData[]> {
  const response = await fetch(`${API_URL}/payments/`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to load payments");
  }

  return response.json();
}

export async function createPayment(
  data: CreatePaymentData
): Promise<PaymentData> {
  const response = await fetch(`${API_URL}/payments/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to create payment");
  }

  return response.json();
}
