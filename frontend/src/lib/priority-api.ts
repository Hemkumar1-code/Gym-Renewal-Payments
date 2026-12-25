export interface PriorityRequest {
  member_ref: string;
  membership_ref: string;
  outstanding_paise: number;
  overdue_days: number;
  days_to_expiry: number;
  outstanding_percentage: number;
  is_frozen: boolean;
  data_review_required: boolean;
  email_opt_out: boolean;
  sms_opt_out: boolean;
}

export interface PriorityResponse {
  member_ref: string;
  membership_ref: string;
  priority_score: number;
  priority_level: "HIGH" | "MEDIUM" | "LOW";
  status: "READY_FOR_REVIEW" | "REVIEW_DATA" | string;
  reasons: string | string[];
  recommended_action: string;

  // New AI explanation fields
  score_breakdown?: unknown;
  priority_explanation?: unknown;
}

export async function getPriority(
  data: PriorityRequest
): Promise<PriorityResponse> {
  const response = await fetch("/api/priority", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.error || `Priority API failed: ${response.status}`
    );
  }

  return response.json();
}