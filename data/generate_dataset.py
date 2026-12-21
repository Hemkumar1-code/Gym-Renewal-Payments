
import pandas as pd
import numpy as np
from datetime import date, timedelta
from pathlib import Path

# Reproducible synthetic dataset
rng = np.random.default_rng(21)

TOTAL_RECORDS = 5000
TODAY = date(2026, 12, 17)

# Create 4,200 unique members.
# Some members will have multiple memberships.
unique_members = [
    f"MEM{i:05d}" for i in range(1, 4201)
]

member_refs = unique_members + list(
    rng.choice(
        unique_members,
        size=TOTAL_RECORDS - len(unique_members),
        replace=True
    )
)

rng.shuffle(member_refs)

records = []

for i, member_ref in enumerate(member_refs, start=1):

    # Membership fee in paise
    total_fee = int(
        rng.choice([
            500000, 800000, 1000000,
            1200000, 1500000, 2000000, 2500000
        ])
    )

    # Generate payment percentage
    paid_percentage = float(
        rng.choice(
            [0, 0.1, 0.25, 0.5, 0.7, 0.9, 1],
            p=[0.06, 0.06, 0.12, 0.20, 0.20, 0.16, 0.20]
        )
    )

    paid_amount = int(total_fee * paid_percentage)
    outstanding = total_fee - paid_amount

    # Payment due date
    due_date = TODAY + timedelta(
        days=int(rng.integers(-45, 31))
    )

    # Membership expiry date
    expiry_date = TODAY + timedelta(
        days=int(rng.integers(-20, 91))
    )

    # Freeze period
    freeze_start = ""
    freeze_end = ""

    if rng.random() < 0.12:
        start = TODAY + timedelta(
            days=int(rng.integers(-25, 16))
        )
        end = start + timedelta(
            days=int(rng.integers(3, 22))
        )

        freeze_start = start.isoformat()
        freeze_end = end.isoformat()

    # Reminder history
    reminders = int(
        rng.choice(
            [0, 1, 2, 3, 4, 5, 6],
            p=[0.35, 0.22, 0.16, 0.12, 0.08, 0.05, 0.02]
        )
    )

    # Channel-specific opt-outs
    email_opt_out = bool(rng.random() < 0.08)
    sms_opt_out = bool(rng.random() < 0.12)

    # Introduce a small number of inconsistent balances
    if rng.random() < 0.012:
        outstanding = max(
            0,
            outstanding + int(
                rng.choice([-100000, 100000])
            )
        )

    # Introduce some missing due dates for validation testing
    if rng.random() < 0.006:
        due_date_value = ""
    else:
        due_date_value = due_date.isoformat()

    records.append({
        "member_ref": member_ref,
        "membership_ref": f"MS{i:06d}",
        "total_fee_paise": total_fee,
        "paid_amount_paise": paid_amount,
        "outstanding_paise": outstanding,
        "due_date": due_date_value,
        "expiry_date": expiry_date.isoformat(),
        "freeze_start": freeze_start,
        "freeze_end": freeze_end,
        "reminders_last_30d": reminders,
        "email_opt_out": email_opt_out,
        "sms_opt_out": sms_opt_out
    })


# Convert records to a DataFrame
df = pd.DataFrame(records)

# Save dataset in the data folder
output_path = Path(__file__).with_name("gym_memberships.csv")

df.to_csv(output_path, index=False)

# Display dataset information
print("Dataset generated successfully!")
print("--------------------------------")
print("Total records:", len(df))
print("Unique members:", df["member_ref"].nunique())
print("Unique memberships:", df["membership_ref"].nunique())
print("Total columns:", len(df.columns))
print("Saved location:", output_path)

print("\nFirst five records:")
print(df.head())
