
from pathlib import Path
import pandas as pd

PROJECT_DIR = Path(__file__).resolve().parent.parent

INPUT_FILE = PROJECT_DIR / "data" / "membership_features.csv"
OUTPUT_FILE = PROJECT_DIR / "data" / "priority_results.csv"


def calculate_priority(row):
    score = 0
    reasons = []
    breakdown = []

    outstanding = row["outstanding_paise"]
    overdue_days = row["overdue_days"]
    expiry_days = row["days_to_expiry"]
    outstanding_percentage = row["outstanding_percentage"]

    # 1. Outstanding balance
    if outstanding > 0:
        score += 20
        reasons.append("Outstanding payment exists")
        breakdown.append("Outstanding balance: +20")

    # 2. Overdue payment
    if pd.notna(overdue_days) and overdue_days > 0:
        if overdue_days <= 7:
            score += 10
            reasons.append("Payment overdue by 1-7 days")
            breakdown.append("Overdue payment (1-7 days): +10")

        elif overdue_days <= 30:
            score += 20
            reasons.append("Payment overdue by 8-30 days")
            breakdown.append("Overdue payment (8-30 days): +20")

        else:
            score += 30
            reasons.append("Payment overdue by more than 30 days")
            breakdown.append("Overdue payment (more than 30 days): +30")

    # 3. Outstanding percentage
    if pd.notna(outstanding_percentage):
        if outstanding_percentage >= 50:
            score += 15
            reasons.append(
                "At least 50% of membership fee is outstanding"
            )
            breakdown.append("Outstanding percentage (50% or more): +15")

        elif outstanding_percentage >= 20:
            score += 10
            reasons.append(
                "At least 20% of membership fee is outstanding"
            )
            breakdown.append("Outstanding percentage (20%-49.99%): +10")

    # 4. Membership expiry
    if pd.notna(expiry_days):
        if expiry_days <= 7:
            score += 25
            reasons.append(
                "Membership expires within 7 days or has expired"
            )
            breakdown.append("Expiry within 7 days or expired: +25")

        elif expiry_days <= 30:
            score += 15
            reasons.append(
                "Membership expires within 8-30 days"
            )
            breakdown.append("Expiry within 8-30 days: +15")

    score = min(score, 100)

    # Prepare explanation of the scoring calculation
    score_breakdown = (
        "; ".join(breakdown)
        if breakdown
        else "No scoring factors triggered (+0)"
    )

    # 5. Data quality safeguard
    if bool(row["data_review_required"]) or pd.isna(expiry_days):
        return pd.Series({
            "priority_score": None,
            "priority_level": "REVIEW",
            "status": "REVIEW_DATA",
            "reasons": "Missing or invalid membership information",
            "score_breakdown": "Not scored: data quality review required",
            "priority_explanation": (
                "Priority scoring is withheld until membership data "
                "is verified by staff."
            ),
            "recommended_action": (
                "Verify membership data before contacting the member"
            )
        })

    # 6. Active freeze safeguard
    if bool(row["is_frozen"]):
        return pd.Series({
            "priority_score": None,
            "priority_level": "REVIEW",
            "status": "REVIEW_DATA",
            "reasons": "Membership is currently frozen",
            "score_breakdown": "Not scored: active membership freeze",
            "priority_explanation": (
                "Priority scoring is withheld because the membership "
                "is currently frozen."
            ),
            "recommended_action": (
                "Review membership freeze status before payment "
                "or renewal follow-up"
            )
        })

    # 7. No follow-up required
    if outstanding <= 0 and expiry_days > 30:
        return pd.Series({
            "priority_score": 0,
            "priority_level": "LOW",
            "status": "NO_FOLLOW_UP",
            "reasons": (
                "No outstanding payment and expiry is more than "
                "30 days away"
            ),
            "score_breakdown": "No scoring factors triggered (+0)",
            "priority_explanation": (
                "No outstanding payment exists and membership expiry "
                "is more than 30 days away. No follow-up is currently needed."
            ),
            "recommended_action": "No follow-up required at present"
        })

    # 8. Priority level (original thresholds preserved)
    if score >= 60:
        level = "HIGH"
    elif score >= 30:
        level = "MEDIUM"
    else:
        level = "LOW"

    # 9. Communication opt-out safeguard
    email_opt_out = bool(row["email_opt_out"])
    sms_opt_out = bool(row["sms_opt_out"])

    if email_opt_out and sms_opt_out:
        return pd.Series({
            "priority_score": score,
            "priority_level": level,
            "status": "SUPPRESSED_OPT_OUT",
            "reasons": (
                "Both email and SMS communication are opted out"
            ),
            "score_breakdown": score_breakdown,
            "priority_explanation": (
                f"Score {score}/100 ({level}). "
                f"Contributing factors: {score_breakdown}. "
                "Both email and SMS communication are opted out, "
                "so these channels must be suppressed."
            ),
            "recommended_action": (
                "Suppress email and SMS communication; "
                "do not contact through these channels"
            )
        })

    # Available communication channels
    channels = []

    if not email_opt_out:
        channels.append("Email")

    if not sms_opt_out:
        channels.append("SMS")

    channel_text = " / ".join(channels)

    # 10. Situation-specific recommendations

    if (
        outstanding > 0
        and pd.notna(overdue_days)
        and overdue_days > 0
        and score >= 60
    ):
        action = (
            "Urgent payment follow-up review required. "
            f"Staff can review contact through: {channel_text}"
        )

    elif outstanding > 0:
        action = (
            "Review pending payment and send a payment reminder "
            "if appropriate. "
            f"Available channels: {channel_text}"
        )

    elif expiry_days <= 7:
        action = (
            "Urgent renewal follow-up review required. "
            f"Available channels: {channel_text}"
        )

    elif expiry_days <= 30:
        action = (
            "Send a membership renewal reminder after staff review. "
            f"Available channels: {channel_text}"
        )

    else:
        action = "No follow-up required at present"

    # 11. Generate human-readable priority explanation
    explanation = (
        f"Score {score}/100 ({level}). "
        f"Contributing factors: {score_breakdown}."
    )

    return pd.Series({
        "priority_score": score,
        "priority_level": level,
        "status": "READY_FOR_REVIEW",
        "reasons": (
            "; ".join(reasons)
            if reasons
            else "No major risk factors"
        ),
        "score_breakdown": score_breakdown,
        "priority_explanation": explanation,
        "recommended_action": action
    })


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Feature file not found: {INPUT_FILE}"
        )

    df = pd.read_csv(INPUT_FILE)

    required_columns = [
        "member_ref",
        "membership_ref",
        "outstanding_paise",
        "overdue_days",
        "days_to_expiry",
        "outstanding_percentage",
        "is_frozen",
        "data_review_required",
        "email_opt_out",
        "sms_opt_out"
    ]

    missing = [
        col for col in required_columns
        if col not in df.columns
    ]

    if missing:
        raise ValueError(f"Missing required columns: {missing}")

    results = df.apply(calculate_priority, axis=1)

    output = pd.concat(
        [df[["member_ref", "membership_ref"]], results],
        axis=1
    )

    output.to_csv(OUTPUT_FILE, index=False)

    print("\nPriority Engine completed successfully!")
    print(f"Total memberships analysed: {len(output)}")

    print("\nStatus summary:")
    print(output["status"].value_counts())

    print("\nPriority summary:")
    print(output["priority_level"].value_counts())

    print("\nRecommendation summary:")
    print(output["recommended_action"].value_counts())

    print("\nPriority Score Explanation Samples:")
    print(
        output[
            [
                "member_ref",
                "priority_score",
                "priority_level",
                "score_breakdown",
                "priority_explanation"
            ]
        ].head(10).to_string(index=False)
    )

    print(f"\nSaved: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
