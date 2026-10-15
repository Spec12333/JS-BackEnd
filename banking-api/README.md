# Banking Accounts Mini Backend — REST API

A small backend for a banking account system: customers open accounts in several
currencies, deposit and withdraw money, and transfer it between accounts. Every money
operation is written to a ledger and to an audit log, and transfers are executed inside a
database transaction with row locking, so a failure at any step rolls the whole operation
back.

Built with **Node.js**, **Express 5**, **Sequelize** and **PostgreSQL**. There is no
frontend — the API is meant to be used from Postman or any HTTP client.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [NPM scripts](#npm-scripts)
- [Project structure](#project-structure)
- [Database schema](#database-schema)
- [Business rules](#business-rules)
- [Transaction safety](#transaction-safety)
- [API reference](#api-reference)
- [Response format](#response-format)
- [Error handling](#error-handling)
- [Postman collection](#postman-collection)
- [License](#license)

---

## Tech stack

| Package     | Purpose                                     |
| ----------- | ------------------------------------------- |
| `express`   | Web framework and routing                   |
| `sequelize` | ORM: models, associations, transactions     |
| `pg`        | PostgreSQL driver                           |
| `dotenv`    | Loading configuration from `.env`           |

Requires **Node.js 18+** (the `dev` script uses `node --watch`) and a running
**PostgreSQL** server.

---

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env
#    then fill in your database credentials

# 3. Start the server
npm run dev
```

The database itself does not have to exist beforehand. On startup the server connects to
the `postgres` maintenance database, creates the database named in `DB_NAME` if it is
missing, and then synchronizes the models:

```
Database "banking_accounts" created
Database Connected
Models synchronized (alter mode)
Server is running on 8000
```

All endpoints live under `http://localhost:<PORT>/api`.

---

## Environment variables

| Variable      | Example            | Description                                        |
| ------------- | ------------------ | -------------------------------------------------- |
| `NODE_ENV`    | `development`      | `development` syncs models with `alter: true`      |
| `PORT`        | `8000`             | HTTP port (defaults to `3000`)                     |
| `DB_HOST`     | `localhost`        | PostgreSQL host                                    |
| `DB_PORT`     | `5432`             | PostgreSQL port (defaults to `5432`)               |
| `DB_NAME`     | `banking_accounts` | Database name — created automatically if missing   |
| `DB_USER`     | `postgres`         | Database user                                      |
| `DB_PASSWORD` | `secret`           | Database password                                  |
| `DB_DIALECT`  | `postgres`         | Sequelize dialect (defaults to `postgres`)         |

`.env` is git-ignored; `.env.example` lists every variable with safe defaults.

---

## NPM scripts

| Script          | What it does                                                  |
| --------------- | ------------------------------------------------------------- |
| `npm run dev`   | `NODE_ENV=development`, restarts on file changes (`--watch`)  |
| `npm start`     | `NODE_ENV=production`, plain start                            |

---

## Project structure

```
src/
├── app.js                  # express app: json parser, /api router, error handlers
├── server.js               # bootstrap: ensure database → authenticate → sync → listen
├── config/
│   ├── env.js              # .env loading and defaults
│   └── database.js         # Sequelize instance + ensureDatabaseExists()
├── models/
│   ├── customer.model.js
│   ├── account.model.js
│   ├── transaction.model.js
│   ├── auditLog.model.js
│   └── index.js            # associations, single export point
├── routes/
│   ├── index.js            # mounts /customers, /accounts, /transfers
│   ├── customer.routes.js
│   ├── account.routes.js
│   └── transfer.routes.js
├── controllers/            # read the request, call a service, send the response
├── services/               # business rules and database transactions
├── middlewares/
│   └── errorHandler.js     # notFoundHandler + central errorHandler
└── utils/
    ├── AppError.js         # operational error with a status code
    └── asyncHandler.js     # forwards async rejections to the error handler
```

Each layer has one job: routes map URLs to controllers, controllers only translate between
HTTP and the services, and all business rules live in the services. Nothing but the
services talks to the models.

---

## Database schema

### `customers`

| Column       | Type      | Constraints                       |
| ------------ | --------- | --------------------------------- |
| `id`         | SERIAL    | PRIMARY KEY                       |
| `full_name`  | TEXT      | NOT NULL, 3–150 characters        |
| `email`      | TEXT      | NOT NULL, UNIQUE, valid email     |
| `phone`      | TEXT      | NULL                              |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW()           |

### `accounts`

| Column        | Type      | Constraints                                     |
| ------------- | --------- | ----------------------------------------------- |
| `id`          | SERIAL    | PRIMARY KEY                                     |
| `customer_id` | INTEGER   | NOT NULL, FK → `customers.id`, ON DELETE RESTRICT |
| `currency`    | TEXT      | NOT NULL, one of `AMD`, `USD`, `EUR`            |
| `balance`     | BIGINT    | NOT NULL, DEFAULT 0, cannot go below zero       |
| `status`      | TEXT      | NOT NULL, DEFAULT `active`, one of `active`, `frozen`, `closed` |
| `created_at`  | TIMESTAMP | NOT NULL, DEFAULT NOW()                         |

One customer can have many accounts, in different currencies.

### `transactions` (ledger)

| Column            | Type      | Constraints                                    |
| ----------------- | --------- | ---------------------------------------------- |
| `id`              | SERIAL    | PRIMARY KEY                                    |
| `type`            | TEXT      | NOT NULL, one of `deposit`, `withdraw`, `transfer` |
| `from_account_id` | INTEGER   | NULL, FK → `accounts.id`                       |
| `to_account_id`   | INTEGER   | NULL, FK → `accounts.id`                       |
| `amount`          | BIGINT    | NOT NULL, greater than zero                    |
| `reference`       | TEXT      | NOT NULL, UNIQUE — makes an operation idempotent |
| `note`            | TEXT      | NULL                                           |
| `created_at`      | TIMESTAMP | NOT NULL, DEFAULT NOW()                        |

Which account columns are filled depends on the type, and a model-level validator enforces it:

| `type`     | `from_account_id` | `to_account_id`              |
| ---------- | ----------------- | ---------------------------- |
| `deposit`  | must be NULL      | required                     |
| `withdraw` | required          | must be NULL                 |
| `transfer` | required          | required, different from `from_account_id` |

### `audit_logs`

| Column       | Type      | Constraints             |
| ------------ | --------- | ----------------------- |
| `id`         | SERIAL    | PRIMARY KEY             |
| `action`     | TEXT      | NOT NULL               |
| `meta`       | JSONB     | NOT NULL               |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### Relations

```
customers 1 ──< accounts 1 ──< transactions   (as from_account_id / to_account_id)

audit_logs                                    (standalone, meta holds the account ids)
```

### A note on money

Balances and amounts are `BIGINT` and hold **minor units** (luma, cents), so there is no
floating-point rounding anywhere. The PostgreSQL driver returns 64-bit integers as
strings, so in JSON a balance looks like `"balance": "3500"`. Comparisons in the services
are done with `BigInt`.

---

## Business rules

1. **Frozen and closed accounts reject money operations.** Deposit, withdraw and transfer
   all require `status === "active"` and answer `409` otherwise.
2. **You cannot withdraw or transfer more than the available balance** — the services
   compare the locked balance against the amount and answer `409 Insufficient funds`.
3. **Transfers are atomic.** Both balance updates, the ledger row and the audit row happen
   inside one database transaction.
4. **`reference` prevents duplicate transactions.** It is `UNIQUE`, so replaying the same
   operation answers `409` instead of moving money twice.
5. **Amounts must be positive**, and transfers must use two different accounts of the same
   currency.
6. A closed account cannot be reopened: its status is final.

---

## Transaction safety

Every money operation runs inside `sequelize.transaction()`, and the accounts involved are
read with `lock: t.LOCK.UPDATE`, which issues `SELECT ... FOR UPDATE` and blocks any
concurrent transaction from touching the same rows until this one finishes.

For transfers the two accounts are **always locked in ascending id order**:

```js
const [firstId, secondId] = [fromAccountId, toAccountId].sort((a, b) => a - b);
```

Without that, two opposite transfers (1 → 2 and 2 → 1) running at the same time could each
hold one row and wait for the other — a deadlock. A fixed lock order makes that
impossible.

A transfer performs four steps in one transaction: debit the source, credit the
destination, insert the ledger row, insert the audit row. If any of them throws — a frozen
account, insufficient funds, a duplicate `reference` — the callback rejects and Sequelize
rolls the whole transaction back, so no balance changes and no rows are left behind.

---

## API reference

Base path: `/api`

| Method  | Endpoint                      | Description                       | Success |
| ------- | ----------------------------- | --------------------------------- | ------- |
| `POST`  | `/customers`                  | Create a customer                 | 201     |
| `GET`   | `/customers/:id`              | Customer with their accounts      | 200     |
| `POST`  | `/accounts`                   | Open an account                   | 201     |
| `GET`   | `/accounts/:id`               | Account with its customer         | 200     |
| `PATCH` | `/accounts/:id/status`        | Change the account status         | 200     |
| `POST`  | `/accounts/:id/deposit`       | Deposit money                     | 201     |
| `POST`  | `/accounts/:id/withdraw`      | Withdraw money                    | 201     |
| `POST`  | `/transfers`                  | Transfer between two accounts     | 201     |

`:id` path parameters are integers.

---

### Customers

#### `POST /api/customers`

```json
{
  "full_name": "Test User",
  "email": "t@mail.com",
  "phone": "+37499112233"
}
```

`phone` is optional. The email is trimmed and lower-cased before it is stored, and a
second customer with the same email is rejected with `409`.

```json
{
  "success": true,
  "data": {
    "id": 1,
    "full_name": "Test User",
    "email": "t@mail.com",
    "phone": "+37499112233",
    "created_at": "2026-10-15T14:46:34.179Z"
  }
}
```

#### `GET /api/customers/:id`

Returns the customer together with every account they own.

```json
{
  "success": true,
  "data": {
    "id": 1,
    "full_name": "Test User",
    "email": "t@mail.com",
    "phone": "+37499112233",
    "created_at": "2026-10-15T14:46:34.179Z",
    "accounts": [
      {
        "id": 1,
        "customer_id": 1,
        "currency": "AMD",
        "balance": "3500",
        "status": "active",
        "created_at": "2026-10-15T14:46:34.205Z"
      }
    ]
  }
}
```

---

### Accounts

#### `POST /api/accounts`

```json
{ "customerId": 1, "currency": "AMD" }
```

`currency` must be `AMD`, `USD` or `EUR`. A new account always starts with
`balance: "0"` and `status: "active"` — sending `balance` or `status` is rejected with
`400`.

```json
{
  "success": true,
  "data": {
    "id": 1,
    "customer_id": 1,
    "currency": "AMD",
    "balance": "0",
    "status": "active",
    "created_at": "2026-10-15T14:46:34.205Z"
  }
}
```

#### `GET /api/accounts/:id`

Returns the account with its owner nested under `customer`.

#### `PATCH /api/accounts/:id/status`

```json
{ "status": "frozen" }
```

`status` must be `active`, `frozen` or `closed`. Setting the status it already has is a
no-op and returns the account unchanged; a `closed` account cannot be changed back and
answers `409`.

---

### Money operations

#### `POST /api/accounts/:id/deposit`

```json
{ "amount": 5000, "reference": "dep-1", "note": "salary" }
```

`note` is optional. `reference` must be unique across all transactions.

```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": 1,
      "type": "deposit",
      "from_account_id": null,
      "to_account_id": 1,
      "amount": "5000",
      "reference": "dep-1",
      "note": "salary",
      "created_at": "2026-10-15T14:46:34.236Z"
    },
    "account": {
      "id": 1,
      "customer_id": 1,
      "currency": "AMD",
      "balance": "5000",
      "status": "active",
      "created_at": "2026-10-15T14:46:34.205Z"
    }
  }
}
```

#### `POST /api/accounts/:id/withdraw`

Same body as deposit. Answers `409 Insufficient funds` when the amount exceeds the
balance, and `409 Account is frozen` (or `closed`) when the account is not active. The
response has the same shape, with a `withdraw` ledger row.

---

### Transfers

#### `POST /api/transfers`

```json
{
  "fromAccountId": 1,
  "toAccountId": 2,
  "amount": 500,
  "reference": "tr-1",
  "note": "to savings"
}
```

Both accounts must exist, be `active`, hold the same currency and be different from each
other, and the source must have enough money.

```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": 3,
      "type": "transfer",
      "from_account_id": 1,
      "to_account_id": 2,
      "amount": "500",
      "reference": "tr-1",
      "note": "to savings",
      "created_at": "2026-10-15T14:46:34.309Z"
    },
    "fromAccount": { "id": 1, "balance": "3500", "...": "" },
    "toAccount": { "id": 2, "balance": "500", "...": "" }
  }
}
```

---

## Response format

Every successful response has the same envelope:

```json
{ "success": true, "data": { } }
```

and every error the same one:

```json
{ "success": false, "statusCode": 409, "message": "Insufficient funds" }
```

---

## Error handling

Controllers are wrapped in `asyncHandler`, so a rejected promise is forwarded to the
central error handler instead of hanging the request. Expected failures are thrown as
`AppError` with a status code; Sequelize errors are translated by name.

| Status | When                                                                     |
| ------ | ------------------------------------------------------------------------ |
| `400`  | Missing or malformed fields, transfer to the same account, invalid data   |
| `404`  | Customer, account or route not found                                      |
| `409`  | Frozen/closed account, insufficient funds, duplicate email or `reference` |
| `500`  | Anything unexpected — logged on the server with the full stack            |

---

## Postman collection

`postman_collection.json` in the project root imports into Postman as
**Banking Accounts API**. It is ordered so that running it from top to bottom walks the
whole API:

1. **Customers** — create a customer, read it back with its accounts
2. **Accounts** — open two AMD accounts and one USD account, read one, freeze and unfreeze
3. **Money operations** — deposit, withdraw
4. **Transfers** — a successful transfer
5. **Error cases** — insufficient funds, duplicate reference, currency mismatch, transfer
   to the same account, frozen account, unknown account, duplicate email, unknown route

The collection variable `baseUrl` defaults to `http://localhost:8000/api` — change it if
your `PORT` differs. Ids are captured automatically: the create requests save
`customerId`, `accountId`, `accountId2` and `accountUsdId` into collection variables, so
later requests need no editing. Every `reference` is generated with `{{$guid}}`, so the
collection can be re-run as many times as you like without colliding with the unique
constraint — except in the duplicate-reference example, which deliberately replays the
reference saved by the successful transfer.

---

## License

Released under the **MIT License** — you are free to use, copy, modify and distribute this
code, provided the copyright notice below is kept.

```
MIT License

Copyright (c) 2026 Sergey Israelyan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
