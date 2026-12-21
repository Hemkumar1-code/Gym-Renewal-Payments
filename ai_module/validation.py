
import pandas as pd
from pathlib import Path


# Project folder location
PROJECT_DIR = Path(__file__).resolve().parent.parent

# Dataset and report locations
DATA_FILE = PROJECT_DIR / "data" / "gym_memberships.csv"
REPORT_FILE = PROJECT_DIR / "data" / "validation_report.csv"


def validate_dataset(df):

    issues = []

    # Required columns
    required_columns = [
        "member_ref",
        "membership_ref",
        "total_fee_paise",
        "paid_amount_paise",
        "outstanding_paise",
        "due_date",
        "expiry_date",
        "freeze_start",
        "freeze_end",
        "reminders_last_30d",
        "email_opt_out",
        "sms_opt_out"
    ]

    # Check missing columns
    missing_columns = [
        col for col in required_columns
        if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing columns: {missing_columns}"
        )

    # Check every membership record
    for index, row in df.iterrows():

        row_number = index + 2
        membership_ref = row["membership_ref"]

        def add_issue(message):
            issues.append({
                "row_number": row_number,
                "membership_ref": membership_ref,
                "issue": message
            })

        # 1. Member reference validation
        if pd.isna(row["member_ref"]) or str(row["member_ref"]).strip() == "":
            add_issue("Missing member reference")

        # 2. Membership reference validation
        if pd.isna(membership_ref) or str(membership_ref).strip() == "":
            add_issue("Missing membership reference")

        # 3. Payment validation
        try:
            total = float(row["total_fee_paise"])
            paid = float(row["paid_amount_paise"])
            outstanding = float(row["outstanding_paise"])

            if total < 0 or paid < 0 or outstanding < 0:
                add_issue("Negative payment amount")

            if paid > total:
                add_issue("Paid amount exceeds total fee")

            if abs(total - paid - outstanding) > 0.001:
                add_issue("Outstanding balance mismatch")

        except (ValueError, TypeError):
            add_issue("Invalid financial value")

        # 4. Due date validation
        due = pd.to_datetime(
            row["due_date"],
            errors="coerce"
        )

        if pd.isna(due):
            add_issue("Missing or invalid due date")

        # 5. Expiry date validation
        expiry = pd.to_datetime(
            row["expiry_date"],
            errors="coerce"
        )

        if pd.isna(expiry):
            add_issue("Missing or invalid expiry date")

        # 6. Freeze period validation
        freeze_start = pd.to_datetime(
            row["freeze_start"],
            errors="coerce"
        )

        freeze_end = pd.to_datetime(
            row["freeze_end"],
            errors="coerce"
        )

        start_missing = pd.isna(freeze_start)
        end_missing = pd.isna(freeze_end)

        if start_missing != end_missing:
            add_issue("Incomplete freeze period")

        elif not start_missing and freeze_start > freeze_end:
            add_issue("Freeze start date is after freeze end date")

        # 7. Reminder history validation
        try:
            reminders = float(row["reminders_last_30d"])

            if not reminders.is_integer() or reminders < 0:
                add_issue("Invalid reminder count")

        except (ValueError, TypeError):
            add_issue("Invalid reminder count")

        # 8. Channel opt-out validation
        for column in ["email_opt_out", "sms_opt_out"]:

            value = str(row[column]).strip().lower()

            if value not in ["true", "false"]:
                add_issue(f"Invalid value in {column}")

    # 9. Duplicate membership reference validation
    duplicate_mask = df["membership_ref"].duplicated(
        keep=False
    )

    for index in df[duplicate_mask].index:

        issues.append({
            "row_number": index + 2,
            "membership_ref": df.loc[index, "membership_ref"],
            "issue": "Duplicate membership reference"
        })

    return pd.DataFrame(
        issues,
        columns=[
            "row_number",
            "membership_ref",
            "issue"
        ]
    )


def main():

    print("\nGYM MEMBERSHIP DATA VALIDATION")
    print("=" * 40)

    # Check dataset existence
    if not DATA_FILE.exists():
        print("ERROR: Dataset file not found!")
        print(DATA_FILE)
        return

    print("\nLoading dataset...")

    df = pd.read_csv(DATA_FILE)

    print("Total membership records:", len(df))

    print("\nChecking data quality...")

    report = validate_dataset(df)

    # Generate validation report
    report.to_csv(REPORT_FILE, index=False)

    affected_rows = report["row_number"].nunique()

    print("\nVALIDATION RESULTS")
    print("=" * 40)

    print("Total records:", len(df))
    print("Records with issues:", affected_rows)
    print("Total issues detected:", len(report))

    print(
        "Records without detected issues:",
        len(df) - affected_rows
    )

    if not report.empty:

        print("\nISSUE SUMMARY")

        print(
            report["issue"].value_counts().to_string()
        )

    else:

        print("\nNo data quality issues detected!")

    print("\nReport successfully saved!")
    print(REPORT_FILE)


if __name__ == "__main__":
    main()
