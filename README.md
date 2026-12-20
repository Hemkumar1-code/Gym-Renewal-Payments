\# Gym Renewal Assistant



\## Project Overview

An AI-assisted Gym Renewal and Outstanding Payment Follow-Up Assistant that identifies memberships requiring staff attention using a rule-based priority engine.



\## Technology Stack

\- Python

\- FastAPI

\- Pandas

\- Pydantic

\- Uvicorn



\## Features

\- Membership data validation

\- Feature generation

\- Priority score calculation

\- HIGH, MEDIUM and LOW priority classification

\- Follow-up recommendations

\- Data review and opt-out handling

\- REST API integration



\## API Endpoint

POST /api/priority



\## Run the Project



1\. Create and activate the virtual environment.

2\. Install dependencies:



pip install -r requirements.txt



3\. Start the backend:



python -m uvicorn backend.main:app --reload --port 8000



4\. Open Swagger:



http://127.0.0.1:8000/docs



\## Testing



Run automated tests:



python -m unittest discover -s tests -p "test\_\*.py" -v



Six automated test cases have passed.



\## Current Limitations

\- Uses synthetic membership data.

\- Rule-based priority engine; no trained ML model.

\- Database integration is pending.

\- Frontend integration is pending verification.

\- No automatic email or SMS messages are sent.



Staff members make the final follow-up decision.

