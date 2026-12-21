# Gym Renewal Assistant

## Project Overview

Gym Renewal Assistant is an AI-assisted membership renewal and outstanding payment follow-up system. It analyses membership information using a rule-based priority engine to identify members who may require staff attention.

The system calculates priority scores, classifies memberships into HIGH, MEDIUM and LOW categories, and provides situation-based follow-up recommendations.

## Problem Statement

Gym staff may find it difficult to manually track multiple memberships, pending payments and upcoming expiry dates. This system helps organize membership follow-ups by identifying important cases and recommending suitable staff actions.

## Technology Stack

- Python
- FastAPI
- Pandas
- Pydantic
- Uvicorn

## Features

- Membership data validation
- Membership feature generation
- Priority score calculation
- HIGH, MEDIUM and LOW priority classification
- Situation-based follow-up recommendations
- Data quality review handling
- Membership freeze handling
- Email and SMS opt-out protection
- REST API integration

## Priority Engine

The system uses a rule-based scoring approach based on:

- Outstanding payment
- Number of overdue days
- Outstanding payment percentage
- Membership expiry date

It generates a priority score and recommends appropriate follow-up actions.

**Note:** The current implementation uses predefined business rules, not a trained Machine Learning model.

## API Endpoint

`POST /api/priority`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

## Run the Project

1. Create and activate a Python virtual environment.
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Start the backend:

```bash
python -m uvicorn backend.main:app --reload --port 8000
```

4. Open Swagger documentation:

`http://127.0.0.1:8000/docs`

## Testing

Run automated tests:

```bash
python -m unittest discover -s tests -p "test_*.py" -v
```

Six automated test cases have passed successfully.

## Current Limitations

- Uses synthetic membership data.
- Uses a rule-based priority engine; no trained ML model.
- Database integration is pending.
- Frontend AI Priority integration has been completed and verified.
- No automatic email or SMS messages are sent.
- Staff members make the final follow-up decision.

## Project Status

Backend priority engine implemented, automated tests passed, and source code pushed to the mentor's GitHub repository.
