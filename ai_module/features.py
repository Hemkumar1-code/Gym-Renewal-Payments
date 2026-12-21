
import pandas as pd
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent.parent

DATA_FILE = PROJECT_DIR / "data" / "gym_memberships.csv"

VALIDATION_FILE = PROJECT_DIR / "data" / "validation_report.csv"

OUTPUT_FILE = PROJECT_DIR / "data" / "membership_features.csv"


def create_features(df):

    df = df.copy()

    # Convert dates
    for column in [
        "due_date",
        "expiry_date",
        "freeze_start",
        "freeze_end"
    ]:
        df[column] = pd.to_datetime(
            df[column],
            errors="coerce"
        )

    # Use a fixed reference date for reproducible testing
    today = pd.Timestamp("2026-12-17")

    # 1. Outstanding percentage
    df["outstanding_percentage"] = (
        df["outstanding_paise"]
        / df["total_fee_paise"].replace(0, pd.NA)
    ) * 100

    # 2. Overdue days
    df["overdue_days"] = (
        today - df["due_date"]
    ).dt.days.clip(lower=0)

    # Missing due dates remain missing
    df.loc[
        df["due_date"].isna(),
        "overdue_days"
    ] = pd.NA

    # 3. Days until expiry
    df["days_to_expiry"] = (
        df["expiry_date"] - today
    ).dt.days

    # Missing expiry dates remain missing
    df.loc[
        df["expiry_date"].isna(),
        "days_to_expiry"
    ] = pd.NA

    # 4. Current freeze status
    df["is_frozen"] = (
        df["freeze_start"].notna()
        & df["freeze_end"].notna()
        & (df["freeze_start"] <= today)
        & (df["freeze_end"] >= today)
    )

    # 5. Reminder frequency
    df["reminder_frequency"] = df[
        "reminders_last_30d"
    ]

    # 6. Data review status
    validation = pd.read_csv(VALIDATION_FILE)

    invalid_memberships = set(
        validation["membership_ref"].dropna().astype(str)
    )

    df["data_review_required"] = (
        df["membership_ref"].astype(str).isin(
            invalid_memberships
        )
    )

    # Save features
    df.to_csv(OUTPUT_FILE, index=False)

    return df


def main():

    print("Loading membership dataset...")

    df = pd.read_csv(DATA_FILE)

    print("Creating AI features...")

    result = create_features(df)

    print("\nFEATURE ENGINEERING COMPLETED")

    print("Total records:", len(result))

    print(
        "Records requiring review:",
        result["data_review_required"].sum()
    )

    print("\nSample feature output:")

    print(
        result[
            [
                "membership_ref",
                "outstanding_percentage",
                "overdue_days",
                "days_to_expiry",
                "is_frozen",
                "data_review_required"
            ]
        ].head(10).to_string(index=False)
    )

    print("\nSaved:", OUTPUT_FILE)


if __name__ == "__main__":
    main()
