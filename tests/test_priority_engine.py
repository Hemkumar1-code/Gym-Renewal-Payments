
import unittest
import pandas as pd

from ai_module.priority_engine import calculate_priority


def make_membership(**changes):
    row = {
        "outstanding_paise": 50000,
        "overdue_days": 10,
        "days_to_expiry": 20,
        "outstanding_percentage": 25.0,
        "is_frozen": False,
        "data_review_required": False,
        "email_opt_out": False,
        "sms_opt_out": False,
    }
    row.update(changes)
    return pd.Series(row)


class TestPriorityEngine(unittest.TestCase):

    def test_normal_membership(self):
        result = calculate_priority(make_membership())
        self.assertEqual(result["status"], "READY_FOR_REVIEW")
        self.assertEqual(result["priority_level"], "HIGH")

    def test_no_outstanding_and_far_expiry(self):
        result = calculate_priority(make_membership(
            outstanding_paise=0,
            outstanding_percentage=0,
            overdue_days=0,
            days_to_expiry=60
        ))
        self.assertEqual(result["status"], "NO_FOLLOW_UP")
        self.assertEqual(result["priority_score"], 0)

    def test_data_quality_issue(self):
        result = calculate_priority(make_membership(
            data_review_required=True
        ))
        self.assertEqual(result["status"], "REVIEW_DATA")

    def test_active_freeze(self):
        result = calculate_priority(make_membership(
            is_frozen=True
        ))
        self.assertEqual(result["status"], "REVIEW_DATA")

    def test_both_channels_opted_out(self):
        result = calculate_priority(make_membership(
            email_opt_out=True,
            sms_opt_out=True
        ))
        self.assertEqual(result["status"], "SUPPRESSED_OPT_OUT")

    def test_reminders_do_not_increase_priority(self):
        row = make_membership()
        first_result = calculate_priority(row)

        row["reminder_frequency"] = 10
        second_result = calculate_priority(row)

        self.assertEqual(
            first_result["priority_score"],
            second_result["priority_score"]
        )


if __name__ == "__main__":
    unittest.main()
