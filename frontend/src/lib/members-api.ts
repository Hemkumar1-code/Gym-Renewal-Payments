
const API_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";

export interface MemberData {
  id: number;
  name: string;
  email: string;
  phone: string;
  plan: string;
  fee: number;
  start_date: string;
  renewal_date: string;
}

export interface CreateMemberData {
  name: string;
  email: string;
  phone: string;
  plan: string;
  fee: number;
  start_date: string;
  renewal_date: string;
}

export async function getMembers(): Promise<MemberData[]> {
  const response = await fetch(`${API_URL}/members/`);

  if (!response.ok) {
    throw new Error(`Failed to load members: ${response.status}`);
  }

  return response.json();
}

export async function createMember(
  data: CreateMemberData
): Promise<MemberData> {
  const response = await fetch(`${API_URL}/members/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || `Failed to create member: ${response.status}`);
  }

  return response.json();
}
