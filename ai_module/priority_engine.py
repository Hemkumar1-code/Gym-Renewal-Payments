
from pathlib import Path
import pandas as pd

PROJECT_DIR = Path(__file__).resolve().parent.parent

INPUT_FILE = PROJECT_DIR / "data" / "membership_features.csv"
OUTPUT_FILE = PROJECT_DIR / "data" / "priority_results.csv"


def calculate_priority(row):
    score = 0
    reasons = []

    outstanding = row["outstanding_paise"]
    overdue_days = row["overdue_days"]
    expiry_days = row["days_to_expiry"]
    outstanding_percentage = row["outstanding_percentage"]

    # 1. Outstanding balance
    if outstanding > 0:
        score += 20
        reasons.append("Outstanding payment exists")

    # 2. Overdue payment
    if pd.notna(overdue_days) and overdue_days > 0:
        if overdue_days <= 7:
            score += 10
            reasons.append("Payment overdue by 1–7 days")
        elif overdue_days <= 30:
            score += 20
            reasons.append("Payment overdue by 8–30 days")
        else:
            score += 30
            reasons.append("Payment overdue by more than 30 days")

    # 3. Outstanding percentage
    if pd.notna(outstanding_percentage):
        if outstanding_percentage >= 50:
            score += 15
            reasons.append("At least 50% of the membership fee is outstanding")
        elif outstanding_percentage >= 20:
            score += 10
            reasons.append("At least 20% of the membership fee is outstanding")

    # 4. Membership expiry
    if pd.notna(expiry_days):
        if expiry_days <= 7:
            score += 25
            reasons.append("Membership expires within 7 days or has expired")
        elif expiry_days <= 30:
            score += 15
            reasons.append("Membership expires within 8–30 days")

    score = min(score, 100)

    # 5. Data-quality and freeze safeguards
    needs_review = (
        bool(row["data_review_required"])
        or bool(row["is_frozen"])
        or pd.isna(expiry_days)
    )

    if needs_review:
        return pd.Series({
            "priority_score": None,
            "priority_level": "REVIEW",
            "status": "REVIEW_DATA",
            "reasons": "Data issue, missing expiry date, or active freeze",
            "recommended_action": "Staff must verify membership information"
        })

    # 6. No follow-up required
    if outstanding <= 0 and expiry_days > 30:
        return pd.Series({
            "priority_score": 0,
            "priority_level": "LOW",
            "status": "NO_FOLLOW_UP",
            "reasons": "No outstanding payment and expiry is more than 30 days away",
            "recommended_action": "No follow-up required at present"
        })

    # 7. Priority level
    if score >= 60:
        level = "HIGH"
    elif score >= 30:
        level = "MEDIUM"
    else:
        level = "LOW"

    # 8. Opt-out safeguard
    email_opt_out = bool(row["email_opt_out"])
    sms_opt_out = bool(row["sms_opt_out"])

    if email_opt_out and sms_opt_out:
        status = "SUPPRESSED_OPT_OUT"
        action = "Do not contact; both email and SMS are opted out"
    else:
        status = "READY_FOR_REVIEW"

        channels = []
        if not email_opt_out:
            channels.append("email")
        if not sms_opt_out:
            channels.append("SMS")

        action = (
            "Staff may review a follow-up through: "
            + " / ".join(channels)
        )

    return pd.Series({
        "priority_score": score,
        "priority_level": level,
        "status": status,
        "reasons": "; ".join(reasons) if reasons else "No major risk factors",
        "recommended_action": action
    })


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Feature file not found: {INPUT_FILE}"
        )

    df = pd.read_csv(INPUT_FILE)

    required_columns = [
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

    missing = [col for col in required_columns if col not in df.columns]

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

    print("\nSample results:")
    print(output.head(10).to_string(index=False))

    print(f"\nSaved: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
