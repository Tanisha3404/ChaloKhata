# Chalokhata

A trip expense splitter. Add the people on a trip, log who paid for what & Chalokhata shows the total, each person's fair share, who is owed money, who owes money & the fewest payments needed to settle up.

The frontend is React with Vite, the backend is Express with MongoDB Atlas & the animations use GSAP.

## Features

- Add 2 to 6 people to a trip
- Add expenses with a description, an amount & who paid
- Optional "split between": share an expense with only some people
- Total spent, equal share & each person's balance (paid minus share)
- "Settle up" card: the fewest payments that clear everyone's balance
- Delete expenses & remove people (removing a person also deletes the expenses they paid for)
- Data is saved in MongoDB, so it is still there after a refresh
- Loading state & a clear error message with a "Try again" button if the server is down
- Welcome screen and GSAP animations (scroll reveals, parallax, count-up numbers) with reduced-motion support

## Tech

| Part | Tools |
|---|---|
| Client | React, Vite, GSAP |
| Server | Node.js, Express, Mongoose, helmet, cors, express-rate-limit, dotenv |
| Database | MongoDB Atlas |

## Folder structure

```
chalokhata/
├─ client/                 React app
│  └─ src/
│     ├─ api.js            every request to the server
│     ├─ App.jsx           loads data, handles add / delete
│     ├─ components/       Hero, GroupSetup, ExpenseForm, Totals, BalanceView, Settlements, ExpenseList ...
│     └─ animations/       GSAP animations
└─ server/                 Express API
   ├─ .env.example         copy to .env and fill in
   └─ src/
      ├─ index.js          starts the server
      ├─ app.js            middleware and routes
      ├─ db.js             MongoDB connection
      ├─ seed.js           fills the database with a sample trip
      ├─ models/           Person.js, Expense.js
      ├─ routes/           people.js, expenses.js, summary.js
      ├─ middleware/       error handling
      └─ utils/            validation and money maths
```

## Run it on your computer

You need Node.js 20.19 or newer and a free [MongoDB Atlas](https://www.mongodb.com/atlas) account.

### 1. Set up the database

1. In Atlas, create a free cluster.
2. **Database Access:** create a user with a password and the "Read and write to any database" role.
3. **Network Access:** allow your IP address (or `0.0.0.0/0` while developing).
4. Click **Connect, then Drivers** on your cluster and copy the connection string.

### 2. Start the server

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and fill it in:

```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/chalokhata?retryWrites=true&w=majority
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

- Replace `<username>` and `<password>` with your Atlas user. Special characters in the password must be URL-encoded.
- `chalokhata` after `.mongodb.net/` is the database name.
- Never commit `.env`. It is listed in `.gitignore`.

Then:

```bash
npm run seed    # optional: fills the database with a sample trip (replaces existing data)
npm run dev     # starts the API on http://localhost:5000
```

You should see `MongoDB connected` and `API running on http://localhost:5000`.

### 3. Start the client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the link Vite prints (usually http://localhost:5173). The client talks to `http://localhost:5000` by default. To use a different server address, set `VITE_API_URL` in `client/.env` (see `client/.env.example`).

## Environment variables

| Where | Name | Meaning |
|---|---|---|
| server | `MONGO_URI` | MongoDB Atlas connection string (required) |
| server | `PORT` | Port for the API (default 5000) |
| server | `CLIENT_ORIGIN` | Website(s) allowed to call the API, comma-separated. Empty allows all. |
| client | `VITE_API_URL` | Address of the API (default `http://localhost:5000` in development) |

## API

All routes start with `/api`. Errors are always JSON like `{ "error": "message" }`.

| Method and path | What it does | Success |
|---|---|---|
| `GET /api/people` | List all people | 200 |
| `POST /api/people` | Add a person. Body: `{ "name": "Aman" }` | 201 |
| `DELETE /api/people/:id` | Remove a person and the expenses they paid for | 200 |
| `GET /api/expenses` | List all expenses, newest first | 200 |
| `POST /api/expenses` | Add an expense | 201 |
| `PUT /api/expenses/:id` | Edit an expense (send only the fields to change) | 200 |
| `DELETE /api/expenses/:id` | Delete an expense | 200 |
| `GET /api/summary` | Total, equal share and each person's paid / share / net | 200 |
| `GET /api/settlements` | The fewest payments that settle everyone up | 200 |
| `GET /api/health` | Check that the server is running | 200 |

Example body for adding an expense:

```json
{ "description": "Dinner", "amount": 900, "paidBy": "Aman" }
```

`splitAmong` is optional. Send a list of names to share the expense with only those people or leave it out (or send `null`) to split between everyone:

```json
{ "description": "Snacks", "amount": 300, "paidBy": "Aman", "splitAmong": ["Riya"] }
```

### Validation

- `400` for bad input: a missing description, an amount that is not above 0 (or has more than 2 decimal places), an unknown person, a duplicate name (ignoring upper and lower case), more than 6 people, an invalid id or a body that is not valid JSON.
- `404` when an id does not exist or the route does not exist.

## Data model

- **Person:** `name` (unique, ignoring case), `color`
- **Expense:** `description`, `amount`, `paidBy` (a person's name), `splitAmong` (optional list of names), `date`

Totals and balances are never stored. The server works them out from the people and expenses each time, so they cannot go out of sync.

## How the money maths works

Amounts are converted to paise (whole numbers) before adding, which avoids decimal errors like `0.1 + 0.2`. When an amount does not divide evenly, such as 100 between 3 people, the extra paise go to the first people so every split adds up exactly.

Example: Aman paid 900, Riya paid 300, Karan paid 0.

- Total: 1200, equal share: 400
- Aman is owed 500, Riya owes 100, Karan owes 400
- Settle up: Karan pays Aman 400, Riya pays Aman 100

## Troubleshooting

- **`querySrv ECONNREFUSED` when connecting:** your network is blocking the DNS lookup Atlas needs. Add `DNS_SERVERS=8.8.8.8,1.1.1.1` to `server/.env`, or change your computer's DNS to a public one.
- **`bad auth` or authentication failed:** check the username and password in `MONGO_URI`, and URL-encode special characters in the password.
- **Connection timeout:** check Atlas Network Access allows your IP.
- **The page says "We could not load your trip":** the client cannot reach the server. Check that `npm run dev` is running in `server/`.