# Grant Application App

A full-stack web application where users can browse grant opportunities, search and filter grants, view grant details, and submit grant applications.

---

## 1. Tech Stack

| Layer           | Technology       |
| --------------- | ---------------- |
| Database        | SQLite           |
| Backend         | Node.js, Express |
| Database Driver | better-sqlite3   |
| Frontend        | React, Vite      |
| Styling         | CSS              |

---

## 2. Main Features

### Grants List

Users can:

* Browse grant opportunities
* Search by grant title or donor
* Filter by sector
* Filter by eligible country
* Hide expired grants by default
* Show expired grants with a toggle
* Sort grants by deadline
* Navigate using pagination
* See the number of applications for each grant

### Grant Detail Page

Users can:

* View full grant information
* View eligible countries
* View existing applications
* Submit a new application

### Application Validation

The backend validates that:

* Organization name is required
* Organization email is required and valid
* Requested amount is required
* Requested amount is within the grant funding range
* Expired grants cannot receive new applications
* The same email cannot apply twice to the same grant

---

## 3. Project Structure

```txt
Grant-Application/
│
├── data/
│   ├── grants.json
│   └── applications.json
│
├── database/
│   ├── schema.sql
│   ├── init-db.js
│   ├── seed.js
│   └── grants.db
│
├── backend/
│   ├── db.js
│   ├── server.js
│   └── routes/
│       ├── grants.js
│       └── applications.js
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── package.json
└── README.md
```

---

## 4. How to Run the Project

### Step 1: Install Root Dependencies

From the project root:

```bash
npm install
```

---

### Step 2: Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

---

### Step 3: Create the Database

```bash
npm run db:init
```

This creates the SQLite database file:

```txt
database/grants.db
```

---

### Step 4: Seed the Database

```bash
npm run db:seed
```

This loads data from:

```txt
data/grants.json
data/applications.json
```

Expected output:

```txt
Database seeded successfully.
Grants inserted: 1500
Eligible country rows inserted: 5962
Applications inserted: 600
```

---

### Step 5: Run the Backend

```bash
npm run dev
```

The backend runs at:

```txt
http://localhost:3001
```

---

### Step 6: Run the Frontend

Open a second terminal:

```bash
cd frontend
npm run dev
```

The frontend runs at:

```txt
http://localhost:5173
```

---

## 5. API Routes

### GET `/grants`

Returns a paginated list of grants.

Supports:

* Search by title or donor
* Sector filter
* Eligible country filter
* Show or hide expired grants
* Deadline sorting
* Pagination
* Application count per grant

Example:

```txt
GET /grants?page=1&limit=20&search=health&sector=Health&country=Lebanon
```

---

### GET `/grants/:id`

Returns one grant with full details.

Includes:

* Grant information
* Eligible countries
* Existing applications

Example:

```txt
GET /grants/G00001
```

---

### POST `/applications`

Submits a new grant application.

Example request body:

```json
{
  "grant_id": "G00001",
  "org_name": "Test NGO",
  "org_email": "test@example.org",
  "requested_amount_usd": 150000
}
```

---

## 6. Database Design

The database has three main tables:

```txt
grants
grant_eligible_countries
applications
```

### `grants`

Stores the main grant information.

Important fields:

* `id`
* `title`
* `donor`
* `donor_type`
* `sector`
* `min_amount_usd`
* `max_amount_usd`
* `duration_months`
* `deadline`
* `description`

Each row represents one grant opportunity.

---

### `grant_eligible_countries`

Stores the countries eligible for each grant.

Important fields:

* `grant_id`
* `country`

This table is separate because one grant can have many eligible countries.

Example:

```txt
grant_id | country
---------|---------
G00001   | Lebanon
G00001   | Jordan
G00001   | Syria
```

This design makes filtering by country easier and more scalable.

---

### `applications`

Stores submitted grant applications.

Important fields:

* `id`
* `grant_id`
* `org_name`
* `org_email`
* `requested_amount_usd`
* `status`
* `submitted_at`

Each application belongs to one grant.

---

## 7. Duplicate Application Rule

The rule is:

> The same organization email cannot apply twice to the same grant.

This is enforced in the database using:

```sql
UNIQUE (grant_id, org_email)
```

It is also checked in the backend so the frontend can show a clear error message.

The database constraint is the most important part because it guarantees the rule even if two requests happen at the same time.

---

## 8. Deadline and Expired Grant Logic

A grant is considered open if:

* Its deadline is today or in the future
* OR its deadline is `NULL`

A grant is expired if:

* Its deadline is before the current date

Expired grants are hidden by default.

Users can show expired grants using the frontend toggle.

---

## 9. No-Deadline Sorting

Grants are sorted by deadline from soonest to latest.

Grants with no deadline are placed last using:

```sql
ORDER BY deadline IS NULL ASC, deadline ASC
```

This was chosen because grants with real deadlines are more urgent. Grants with no deadline are still open, but they are less time-sensitive.

---

## 10. Why Filtering and Pagination Are Done in the Backend

Search, filtering, sorting, and pagination are handled in the backend/database layer.

This is important because the frontend should not load all grants and filter them in the browser.

With 1,500 grants, browser filtering may still work. But with 150,000 grants, it would become slow and inefficient.

The backend uses SQL queries to return only the grants needed for the current page.

---

## 11. Frontend Overview

The frontend is built with React and Vite.

Main pages:

* `GrantsPage.jsx`
* `GrantDetailPage.jsx`

Main components:

* `GrantCard.jsx`
* `ApplicationForm.jsx`
* `ApplicationsList.jsx`

The frontend handles:

* Search input
* Filter controls
* Pagination controls
* Loading states
* Empty states
* Error states
* Displaying backend validation errors

---

## 12. Backend Overview

The backend is built with Node.js and Express.

Main files:

* `backend/server.js`
* `backend/db.js`
* `backend/routes/grants.js`
* `backend/routes/applications.js`

The backend handles:

* API routes
* SQL queries
* Search and filtering
* Pagination
* Application counts
* Grant details
* Application validation
* Database inserts
* Error responses

---

## 13. Weakest Part of the Solution

The weakest part of the solution is that there is no authentication system.

The app identifies organizations only by the email entered in the application form. This is enough for the task, but in a real production system, organizations should have accounts and verified emails.

Another limitation is that there is no admin dashboard for reviewing or updating application statuses.

---

## 14. What I Would Improve With One More Week

With one more week, I would add:

* Organization authentication
* Email verification
* Admin dashboard
* Ability to approve or reject applications


---



