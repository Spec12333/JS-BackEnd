# Online Course Platform — REST API

A backend for an online course platform, similar to a simplified Udemy or Coursera.
Instructors create courses and fill them with lessons, students enroll and track their
progress, and an administrator manages the whole platform.

Built with **Node.js**, **Express 5**, **Sequelize** and **PostgreSQL**, with JWT
authentication and role-based authorization. There is no frontend — the API is meant to
be used from Postman or any HTTP client.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [NPM scripts](#npm-scripts)
- [Seed data](#seed-data)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Data model](#data-model)
- [Roles and permissions](#roles-and-permissions)
- [API reference](#api-reference)
- [Response format](#response-format)
- [Error handling](#error-handling)
- [Validation](#validation)
- [Database startup sequence](#database-startup-sequence)
- [Why `sync({ force: true })` is dangerous](#why-sync-force-true-is-dangerous)
- [Postman collection](#postman-collection)
- [License](#license)

---

## Tech stack

| Package        | Purpose                                            |
| -------------- | -------------------------------------------------- |
| `express`      | Web framework and routing                          |
| `sequelize`    | ORM: models, associations, synchronization         |
| `pg`           | PostgreSQL driver                                  |
| `jsonwebtoken` | Issuing and verifying JWT access tokens            |
| `bcrypt`       | Password hashing                                   |
| `joi`          | Request validation (body, params, query)           |
| `dotenv`       | Loading configuration from `.env`                  |

Requires **Node.js 18+** and a running **PostgreSQL** server.

---

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env
#    then fill in your database credentials and a JWT secret

# 3. Populate the database with demo data (optional but recommended)
npm run seed

# 4. Start the server in development mode
npm run dev
```

The database does **not** have to exist beforehand — on startup the application connects
to the server's default `postgres` database, checks `pg_database`, and creates the target
database if it is missing.

Once running, the API is available at `http://localhost:<PORT>/api`.

---

## Environment variables

All configuration is read in `src/config/env.js` and exported as a single object. No other
file reads `process.env` directly.

| Variable         | Example            | Description                                        |
| ---------------- | ------------------ | -------------------------------------------------- |
| `NODE_ENV`       | `development`      | Controls how models are synchronized on startup    |
| `PORT`           | `3000`             | Port the HTTP server listens on                    |
| `DB_HOST`        | `localhost`        | PostgreSQL host                                    |
| `DB_PORT`        | `5432`             | PostgreSQL port                                    |
| `DB_NAME`        | `course_platform`  | Database name (created automatically if missing)   |
| `DB_USER`        | `postgres`         | Database user                                      |
| `DB_PASSWORD`    | `postgres`         | Database password                                  |
| `DB_DIALECT`     | `postgres`         | Sequelize dialect                                  |
| `JWT_SECRET`     | `change_me`        | Secret used to sign tokens                         |
| `JWT_EXPIRES_IN` | `1d`               | Token lifetime                                     |

`.env` is listed in `.gitignore` and is never committed. Use `.env.example` as a template.

---

## NPM scripts

| Script          | What it does                                                           |
| --------------- | ---------------------------------------------------------------------- |
| `npm run dev`   | Starts the server with `NODE_ENV=development` and Node's native watcher |
| `npm start`     | Starts the server with `NODE_ENV=production`                            |
| `npm run seed`  | Fills the database with demo users, courses, lessons and enrollments    |

---

## Seed data

`npm run seed` creates one account per role plus realistic sample content. The script is
**idempotent** — running it twice will not duplicate anything, it simply reports what
already exists.

| Email             | Role       | Password | What they have                                            |
| ----------------- | ---------- | -------- | --------------------------------------------------------- |
| `admin@test.com`  | admin      | `123456` | Full access to users, courses and enrollments             |
| `i1@test.com`     | instructor | `123456` | 3 courses, one of them still unpublished                  |
| `s1@test.com`     | student    | `123456` | 3 enrollments: active, completed and cancelled            |

The seeded courses — *Node.js Basics*, *Advanced PostgreSQL* and an unpublished draft —
cover every interesting case: published and unpublished courses, courses with several
ordered lessons, and enrollments in all three states.

---

## Architecture

The project follows a strict **layered architecture**. Every request travels through the
layers in the same order, and each layer has exactly one job.

```
Client → Route → Middleware → Controller → Service → Model → Database
```

| Layer           | Responsibility                                                          | Never does                          |
| --------------- | ----------------------------------------------------------------------- | ----------------------------------- |
| **Routes**      | Declare URL and HTTP method, attach middlewares, call the controller     | Business logic or database access   |
| **Middlewares** | Verify the JWT, check the role, validate input                           | Talk to the database for logic      |
| **Controllers** | Read `req.params` / `req.body` / `req.user`, call a service, send JSON   | Business rules or Sequelize queries |
| **Services**    | Business rules, ownership checks, Sequelize queries and joins            | Touch `req` or `res`                |
| **Models**      | Table definitions, column validations, associations                      | Handle requests                     |
| **Config**      | Database connection, environment variables                               | Business logic                      |
| **Utils**       | Reusable helpers: JWT, `AppError`, `asyncHandler`                        | Depend on specific entities         |

The rule of thumb used throughout: **if a controller contains `await Course.findAll(...)`,
the code is in the wrong place.** Controllers in this project are three lines long — they
call a service and send the result.

When anything goes wrong in any layer, an `AppError` is thrown and travels to the single
global error handler, which produces the response.

---

## Project structure

```
online-course-platform/
├── src/
│   ├── config/
│   │   ├── database.js          # Sequelize instance + creates the DB if missing
│   │   └── env.js               # reads and exports values from .env
│   ├── constants/
│   │   ├── roles.js             # ROLES = { ADMIN, INSTRUCTOR, STUDENT }
│   │   └── errors/              # one error catalogue per entity
│   │       ├── auth.errors.js
│   │       ├── user.errors.js
│   │       ├── course.errors.js
│   │       ├── lesson.errors.js
│   │       ├── enrollment.errors.js
│   │       └── validation.errors.js
│   ├── models/
│   │   ├── index.js             # imports all models + defines ALL associations
│   │   ├── user.model.js
│   │   ├── course.model.js
│   │   ├── lesson.model.js
│   │   └── enrollment.model.js
│   ├── routes/
│   │   ├── index.js             # combines all routers under /api
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── course.routes.js
│   │   ├── lesson.routes.js
│   │   └── enrollment.routes.js
│   ├── controllers/             # one controller per entity
│   ├── services/                # one service per entity — all business logic
│   ├── middlewares/
│   │   ├── auth.middleware.js   # authentication + authorization(...roles)
│   │   ├── validate.middleware.js
│   │   └── errorHandler.js      # global error handler + 404 handler
│   ├── seeders/
│   │   └── seed.js
│   ├── utils/
│   │   ├── jwt.js               # generateToken, verifyToken
│   │   ├── AppError.js          # custom error class
│   │   └── asyncHandler.js      # wraps async controllers
│   ├── app.js                   # express app, middlewares, routes, error handler
│   └── server.js                # connects the DB, syncs models, starts the server
├── .env.example
├── .gitignore
├── package.json
├── postman_collection.json
└── README.md
```

---

## Data model

Four entities. Every table also gets `createdAt` and `updatedAt` automatically.

### User

| Field      | Type            | Rules                                                      |
| ---------- | --------------- | ---------------------------------------------------------- |
| `id`       | INTEGER         | Primary key, auto-generated                                |
| `fullName` | STRING          | Required, 2–100 characters                                 |
| `email`    | STRING          | Required, unique, must be a valid email                    |
| `password` | STRING          | Required, min 6 characters, stored hashed, never returned  |
| `role`     | ENUM            | `admin` \| `instructor` \| `student`, default `student`    |

The password is protected by a `defaultScope` that excludes it from every query. Logging
in uses an explicit `withPassword` scope — the only place where the hash is ever read.

### Course

| Field          | Type           | Rules                                                     |
| -------------- | -------------- | --------------------------------------------------------- |
| `id`           | INTEGER        | Primary key                                               |
| `title`        | STRING         | Required, 3–150 characters                                |
| `description`  | TEXT           | Required                                                  |
| `category`     | STRING         | Required (e.g. `Programming`, `Design`)                   |
| `level`        | ENUM           | `beginner` \| `intermediate` \| `advanced`, default first |
| `price`        | DECIMAL(10,2)  | Required, ≥ 0 (0 means free)                              |
| `isPublished`  | BOOLEAN        | Default `false` — students only see published courses     |
| `instructorId` | FK → User.id   | Required, the instructor who owns the course              |

### Lesson

| Field      | Type           | Rules                                                      |
| ---------- | -------------- | ---------------------------------------------------------- |
| `id`       | INTEGER        | Primary key                                                |
| `title`    | STRING         | Required                                                   |
| `content`  | TEXT           | Required                                                   |
| `videoUrl` | STRING         | Optional, must be a valid URL if given                     |
| `duration` | INTEGER        | Required, in minutes, > 0                                  |
| `order`    | INTEGER        | Required, unique **within the same course**                |
| `courseId` | FK → Course.id | Required, lessons are deleted with the course (CASCADE)    |

### Enrollment (junction table)

| Field        | Type           | Rules                                                      |
| ------------ | -------------- | ---------------------------------------------------------- |
| `id`         | INTEGER        | Primary key                                                |
| `userId`     | FK → User.id   | Required, the student                                      |
| `courseId`   | FK → Course.id | Required                                                   |
| `status`     | ENUM           | `active` \| `completed` \| `cancelled`, default `active`   |
| `progress`   | INTEGER        | 0–100 percent, default 0                                   |
| `enrolledAt` | DATE           | Default now                                                |

The pair `(userId, courseId)` carries a composite unique index, so a student cannot enroll
twice in the same course.

### Relationships

| Relationship          | Type                           | Alias                         |
| --------------------- | ------------------------------ | ----------------------------- |
| Instructor → Courses  | One-to-Many                    | `courses` / `instructor`      |
| Course → Lessons      | One-to-Many (CASCADE on delete)| `lessons` / `course`          |
| Students ↔ Courses    | Many-to-Many through Enrollment| `enrolledCourses` / `students`|
| Enrollment → User     | Many-to-One                    | `user`                        |
| Enrollment → Course   | Many-to-One                    | `course`                      |

All associations live in a single file, `src/models/index.js`, so the whole schema can be
read in one place.

---

## Roles and permissions

Every user has exactly one role. New registrations are always created as `student` — any
`role` sent in the request body is ignored. Only an admin can change someone's role.

| Role           | Who they are     | What they can do                                                                                       |
| -------------- | ---------------- | ------------------------------------------------------------------------------------------------------ |
| **admin**      | Platform manager | Everything: manage all users, any course, lesson or enrollment                                          |
| **instructor** | Teacher          | Create courses; update and delete **only their own**; manage lessons in their courses; see their students |
| **student**    | Learner          | Browse published courses, enroll and unenroll, view lessons **only of courses they are enrolled in**, update their progress |

Checking the role is not enough, so every service also performs an **ownership check**:
an instructor cannot edit another instructor's course, and a student cannot update someone
else's enrollment. These checks live in the service layer, next to the business rules they
protect.

### Business rules enforced by the services

- A student can only enroll in a **published** course.
- A student cannot enroll **twice** in the same course.
- An instructor cannot enroll in **their own** course.
- Lessons are visible only to users with an **active or completed** enrollment, to the
  course owner, and to admins.
- Two lessons in the same course cannot share the same `order`.
- When progress reaches **100**, the enrollment status automatically becomes `completed`.
- A **cancelled** enrollment can no longer be updated.
- An admin cannot delete their own account or change their own role.
- Unpublished courses are visible only to their owner and to admins.

---

## API reference

All routes are prefixed with `/api`. "Public" means no token is required.

### Auth

| Method | Endpoint         | Access    | Description                        |
| ------ | ---------------- | --------- | ---------------------------------- |
| POST   | `/auth/register` | Public    | Register a new user (role: student)|
| POST   | `/auth/login`    | Public    | Log in, returns a JWT token        |
| GET    | `/auth/me`       | Logged in | Current user                       |

### Users

| Method | Endpoint          | Access | Description                                   |
| ------ | ----------------- | ------ | --------------------------------------------- |
| GET    | `/users`          | admin  | List all users, optional filter `?role=`      |
| GET    | `/users/:id`      | admin  | User with their courses or enrolled courses   |
| PATCH  | `/users/:id/role` | admin  | Change a user's role                          |
| DELETE | `/users/:id`      | admin  | Delete a user (not yourself)                  |

### Courses

| Method | Endpoint               | Access             | Description                                            |
| ------ | ---------------------- | ------------------ | ------------------------------------------------------ |
| GET    | `/courses`             | Public             | Published courses with instructor and lesson count. Filters: `?category=`, `?level=` |
| GET    | `/courses/my`          | instructor         | The instructor's own courses, including unpublished     |
| GET    | `/courses/:id`         | Public             | Course + instructor + lessons ordered by `order`        |
| POST   | `/courses`             | instructor, admin  | Create a course (owner = the logged-in user)            |
| PUT    | `/courses/:id`         | owner, admin       | Update a course                                         |
| DELETE | `/courses/:id`         | owner, admin       | Delete a course (its lessons are deleted too)           |
| GET    | `/courses/:id/students`| owner, admin       | Enrolled students with their status and progress        |

### Lessons

| Method | Endpoint                      | Access                          | Description             |
| ------ | ----------------------------- | ------------------------------- | ----------------------- |
| GET    | `/courses/:courseId/lessons`  | enrolled student, owner, admin  | Lessons of a course     |
| POST   | `/courses/:courseId/lessons`  | owner, admin                    | Add a lesson to a course|
| GET    | `/lessons/:id`                | enrolled student, owner, admin  | A single lesson         |
| PUT    | `/lessons/:id`                | owner, admin                    | Update a lesson         |
| DELETE | `/lessons/:id`                | owner, admin                    | Delete a lesson         |

### Enrollments

| Method | Endpoint                    | Access                | Description                                 |
| ------ | --------------------------- | --------------------- | ------------------------------------------- |
| POST   | `/enrollments`              | student               | Enroll in a course (body: `courseId`)       |
| GET    | `/enrollments/me`           | student               | My enrollments + course + instructor        |
| PATCH  | `/enrollments/:id/progress` | student (own)         | Update progress (0–100)                     |
| DELETE | `/enrollments/:id`          | student (own), admin  | Cancel an enrollment                        |
| GET    | `/enrollments`              | admin                 | All enrollments with user and course        |

> "Owner" means the instructor who created the course. `/courses/my` is declared **before**
> `/courses/:id` in the router, otherwise Express would treat `my` as an id.

### Joined responses

These endpoints return real joined data rather than bare ids:

- `GET /courses` — every course with its instructor (`id`, `fullName`, `email`) and the number of lessons
- `GET /courses/:id` — the course + instructor + all lessons sorted by `order`
- `GET /enrollments/me` — enrollments + course + the course's instructor (a join across three tables)
- `GET /courses/:id/students` — all enrolled students with their enrollment status and progress
- `GET /users/:id` — the user plus their `courses` (instructor) or `enrolledCourses` (student)

The password is excluded from every joined payload.

---

## Response format

Every response uses the same shape.

**Success**

```json
{
  "success": true,
  "data": { }
}
```

**Error**

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Course not found"
}
```

### Authentication

Send the token issued by `/auth/register` or `/auth/login` in the `Authorization` header:

```
Authorization: Bearer <token>
```

The payload carries only `id` and `role` — never the password. All token logic lives in
`src/utils/jwt.js`; no other file imports `jsonwebtoken`.

---

## Error handling

Controllers and services never build an error response themselves. They **throw** an
`AppError`, and a single global error handler — the last middleware in `app.js` — turns it
into JSON.

```js
// inside a service
if (!course) {
  const { message, statusCode } = COURSE_ERRORS.NOT_FOUND;
  throw new AppError(message, statusCode);
}
```

Error messages are never written inline. Each entity keeps its own catalogue in
`src/constants/errors/`, so every message and status code is defined exactly once.

The global handler also translates framework errors into clean responses:

| Error                                | Status | Response                             |
| ------------------------------------ | ------ | ------------------------------------ |
| `AppError`                           | its own| Its own message                      |
| `SequelizeValidationError`           | 400    | `Invalid input data`                 |
| `SequelizeUniqueConstraintError`     | 409    | `Resource already exists`            |
| `SequelizeForeignKeyConstraintError` | 400    | `Related resource does not exist`    |
| `JsonWebTokenError`                  | 401    | `Your token is invalid`              |
| `TokenExpiredError`                  | 401    | `Your token has expired`             |
| Anything else                        | 500    | `Something went wrong`               |
| Unknown route                        | 404    | `Route not found`                    |

Unexpected errors are logged to the console with their full stack trace; the client only
ever receives the generic message.

### 401 vs 403

**401 Unauthorized** means "I don't know who you are" — the token is missing, malformed or
expired. **403 Forbidden** means "I know who you are, but you are not allowed to do this" —
a student trying to create a course, or an instructor touching someone else's course.

Async controllers are wrapped in `asyncHandler`, so a rejected promise reaches the error
handler without a single `try/catch` in the controller layer.

---

## Validation

Input is validated by Joi schemas in `src/middlewares/validate.middleware.js`. A small
factory turns any schema into a middleware:

```js
router.post(
  '/',
  authentication,
  authorization(ROLES.INSTRUCTOR, ROLES.ADMIN),
  validate(createCourseValidate),
  courseController.createCourse
);
```

Middlewares run in a deliberate order — `authentication → authorization → validate` — so a
caller learns *who they are* before *what they may do*, and only then hears about the shape
of their payload.

The validator collects **all** errors at once instead of stopping at the first one, strips
unknown fields so a client cannot inject columns such as `instructorId`, and converts route
parameters to numbers. Validation failures are reported with the offending field named:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed: \"progress\" must be less than or equal to 100"
}
```

Format checks live in the middleware; business rules stay in the services where they belong.

---

## Database startup sequence

`src/server.js` performs four steps in a fixed order and refuses to start if any of them
fails:

1. **Ensure the database exists** — Sequelize cannot create a database by itself, so the
   app connects to the server's default `postgres` database, checks `pg_database`, and runs
   `CREATE DATABASE` when needed.
2. **Connect** and verify the connection with `sequelize.authenticate()`.
3. **Synchronize the models** with `sequelize.sync()`.
4. **Start Express** — and only now, once the database is known to be reachable.

If any step fails, the error is logged and the process exits with `process.exit(1)`. The
server never comes up on a broken database connection.

Synchronization depends on the environment:

```js
const isDev = NODE_ENV === "development";
await sequelize.sync(isDev ? { alter: true } : {});
```

`alter: true` is convenient while developing — the schema follows the models as you edit
them — but it is restricted to development on purpose, which brings us to the next point.

---

## Why `sync({ force: true })` is dangerous

`force: true` tells Sequelize to **drop every table and recreate it from scratch** on every
start. Each restart wipes all users, courses, lessons and enrollments — not a cleanup you
opt into, but an unconditional `DROP TABLE` that runs before your application even accepts
its first request. On a production database that is irreversible data loss; there is no
confirmation step and no undo.

`alter: true` is gentler but not harmless. It compares the models against the live schema
and issues `ALTER TABLE` statements to close the gap. Rename a field and Sequelize sees an
unknown column plus a missing one — it may drop the old column and the data inside it.
Narrow a type and existing values can be truncated or rejected mid-migration. That is an
acceptable trade-off on a local database you can recreate at will, and an unacceptable one
anywhere else.

This is why schema changes in production are handled by **migrations**: versioned,
reviewable, reversible scripts that run deliberately as part of a deploy, rather than
implicitly at boot. In this project `sync({ alter: true })` runs only when
`NODE_ENV=development`; `npm start` sets `NODE_ENV=production` and synchronizes without
altering anything.

---

## Postman collection

`postman_collection.json` in the project root contains every endpoint, grouped by entity,
along with the error cases worth demonstrating — wrong password, missing token, forbidden
role, duplicate enrollment, duplicate lesson order, invalid id and unknown route.

Import it into Postman, set the `baseUrl` variable to `http://localhost:3000/api`, log in
with one of the seeded accounts and the token variables will be filled in for you.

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
