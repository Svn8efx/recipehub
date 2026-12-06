# RecipeHub – Recipe Sharing and Meal Planner

**Author:** Anish Kumar Jha
**Roll No:** 2501010273

## Live links

| What | Link |
| --- | --- |
| Live website (Vercel) | https://recipehub-opal.vercel.app |
| Backend API (Render) | https://recipehub-api-xqzc.onrender.com |
| API health check | https://recipehub-api-xqzc.onrender.com/api/health |
| GitHub repository | https://github.com/Svn8efx/recipehub |

**Demo logins** (sample accounts created by the seed script)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@recipehub.com` | `Admin@123` |
| User | `demo@recipehub.com` | `Demo@123` |

> **Note:** the backend runs on Render's free plan, which goes to sleep after 15 minutes without visitors. The first request after that can take about 50 seconds. If the website shows "Cannot reach the server", open the API health check link above, wait for `{"status":"ok"}`, then reload the website.

## Description

RecipeHub is a full-stack web application where users share recipes, save favourites and plan their weekly meals. It was built as a college assignment with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- **Accounts:** register, log in, log out. Passwords are hashed with bcrypt. Sessions use JWT with a short-lived access token and a rotating refresh token, so users stay logged in without re-entering their password. Protected pages redirect to login.
- **Profile:** shows your name, email and the recipes you have submitted (with Edit and Delete buttons).
- **Recipes (CRUD):** create, view, edit and delete recipes. Each recipe has a name, description, ingredients, steps, category, prep time, cooking time, servings and an image URL. You can only edit your own recipes.
- **Search, filter and pagination:** search by recipe name, search by ingredient, filter by category. Pagination is done on the backend (8 recipes per page).
- **Ratings and comments:** 1 to 5 star ratings (one rating per user per recipe, which can be changed later). The average rating is calculated with a MongoDB aggregation. Comments show the username.
- **Favourites:** save and remove recipes, with a dedicated Favourites page.
- **Weekly meal planner:** assign a recipe to any day and meal (Breakfast, Lunch, Dinner), change it or remove it.
- **Admin moderation:** users can report a recipe with a reason. Admins see all reported recipes in the Admin Panel and can dismiss the reports or remove the recipe.

## Technologies

| Part | Technology |
| --- | --- |
| Backend | Node.js, Express.js, MongoDB, Mongoose, dotenv, bcrypt, jsonwebtoken (plus `cors`, `helmet`, `express-rate-limit`) |
| Frontend | React (built with Vite), React Router DOM, Fetch API, Context API |

## Project structure

```
recipehub/
├── postman/             RecipeHub.postman_collection.json (all API requests)
├── backend/
│   ├── config/          db.js (MongoDB connection), constants.js (categories, days, meal types)
│   ├── controllers/     the logic for each route (auth, recipes, favourites, meal plan, admin, user)
│   ├── middleware/      auth.js (protect, optionalAuth, adminOnly), errorHandler.js
│   ├── models/          User, Recipe, Comment, MealPlan
│   ├── routes/          URL definitions that connect to the controllers
│   ├── utils/           helpers.js, recipeStages.js (the aggregation pipeline)
│   ├── seed.js          sample data script
│   ├── server.js        starts the Express app
│   └── .env.example
└── frontend/
    ├── index.html
    └── src/
        ├── components/  Navbar, RecipeCard, RecipeForm, Pagination, ProtectedRoute, ...
        ├── context/     AuthContext.jsx (login state)
        ├── hooks/       useAuth.js, useFetch.js
        ├── pages/       Home, Login, Register, RecipeDetails, AddRecipe, EditRecipe,
        │                Profile, Favourites, MealPlanner, AdminPanel
        ├── services/    api.js (the Fetch API helper)
        ├── App.jsx      routes
        ├── main.jsx
        └── styles.css
```

## Installation

You need **Node.js 18 or newer** and **MongoDB**.

### 1. MongoDB setup

Choose one:

- **Local MongoDB:** install MongoDB Community Edition from mongodb.com, then make sure it is running (on Windows it runs as a service after installation). The default address is `mongodb://127.0.0.1:27017`.
- **MongoDB Atlas (cloud):** create a free cluster, create a database user, allow your IP address, and copy the connection string (it looks like `mongodb+srv://user:password@cluster.mongodb.net/recipehub`).

### 2. Backend setup

```bash
cd backend
npm install
```

Create the environment file by copying the example:

```bash
# Windows (Command Prompt)
copy .env.example .env
# macOS / Linux / Git Bash
cp .env.example .env
```

Open `.env` and set your values.

### Environment variables (`backend/.env`)

| Variable | Meaning |
| --- | --- |
| `PORT` | Port for the API. Default `5000`. |
| `MONGO_URI` | MongoDB connection string. Local: `mongodb://127.0.0.1:27017/recipehub` |
| `JWT_SECRET` | A long random string used to sign login tokens. Choose your own and keep it private. |
| `CLIENT_URL` | Address of the frontend, used for CORS. Default `http://localhost:5173`. |
| `JWT_REFRESH_SECRET` | Optional. Separate secret for refresh tokens. If left out, one is derived from `JWT_SECRET`. |
| `ACCESS_TOKEN_EXPIRES` | Optional. How long an access token lasts. Default `15m`. |

The `.env` file is ignored by git so your secrets are not uploaded.

### 3. Seed data

From the `backend` folder:

```bash
npm run seed
```

This adds 10 sample recipes and two accounts. The sample recipes are marked as sample content (they show a note on the recipe page and belong to the author "RecipeHub Sample Kitchen"). There are no fake ratings, comments or users. Running the seed again replaces only the sample recipes. Your own recipes are not touched.

| Account | Email | Password |
| --- | --- | --- |
| Admin | `admin@recipehub.com` | `Admin@123` |
| Demo user | `demo@recipehub.com` | `Demo@123` |

These are for local demonstration only. Do not use them on a public site.

Some sample recipes use photo links from Unsplash. If an image cannot load (no internet, or the link changes), the card shows a plain placeholder with the category. You can change any image URL by editing the recipe, or in `seed.js`.

### 4. Frontend setup

```bash
cd frontend
npm install
```

No `.env` file is needed. During development, Vite forwards `/api` requests to `http://localhost:5000`.

## How to run

Open two terminals.

**Terminal 1 (backend):**

```bash
cd backend
npm run dev      # restarts on changes. Use "npm start" for a normal run.
```

You should see `Server running on http://localhost:5000` and `MongoDB connected`.

**Terminal 2 (frontend):**

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

## API documentation

**Base URL:** `https://recipehub-api-xqzc.onrender.com/api` (local: `http://localhost:5000/api`)

**Authentication:** routes marked *User* or *Admin* need a JWT token in the request header:

```
Authorization: Bearer <token>
```

Login and register return two tokens:

- **Access token** (`token`): valid for 15 minutes. Sent with every request.
- **Refresh token** (`refreshToken`): valid for 7 days. Only used with `/auth/refresh` to get a new access token. Each refresh token can be used once (token rotation), and the server stores only a hash of it.

When an access token expires, the API returns `401`. The frontend then calls `/auth/refresh` automatically and repeats the request, so the user does not notice.

**Errors:** every error returns JSON with a message and a matching HTTP status.

```json
{ "message": "Incorrect email or password" }
```

| Status | Meaning |
| --- | --- |
| 400 | Invalid input (validation failed) |
| 401 | Not logged in, wrong password or expired token |
| 403 | Logged in but not allowed (not the author, or not an admin) |
| 404 | Recipe, comment or route not found |
| 429 | Too many login, register or refresh attempts. Wait and try again |
| 500 | Server error |

### Auth

| Method | Route | Access | Request body | Success response |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | Public | `{ name, email, password }` (password at least 6 characters) | `201` `{ token, refreshToken, user }` |
| POST | `/auth/login` | Public | `{ email, password }` | `200` `{ token, refreshToken, user }` |
| POST | `/auth/refresh` | Public | `{ refreshToken }` | `200` `{ token, refreshToken }` (the old refresh token stops working) |
| POST | `/auth/logout` | Public | `{ refreshToken }` | `200` `{ message }` (the refresh token is revoked) |
| GET | `/auth/me` | User | none | `200` `{ user }` |
| GET | `/users/profile` | User | none | `200` `{ user, recipes }` (the user's own recipes) |

Example login response:

```json
{
  "token": "eyJhbGciOi...",
  "refreshToken": "eyJhbGciOi...",
  "user": { "_id": "6740...", "name": "Demo User", "email": "demo@recipehub.com", "role": "user", "favourites": [] }
}
```

### Recipes

| Method | Route | Access | Request | Success response |
| --- | --- | --- | --- | --- |
| GET | `/recipes` | Public | Query: `search` (name), `ingredient`, `category`, `page` (default 1), `limit` (default 8, max 24) | `200` `{ recipes, page, totalPages, total }` |
| GET | `/recipes/options` | Public | none | `200` `{ recipes: [{ _id, title }] }` |
| GET | `/recipes/:id` | Public | none (send a token to also get `myRating`) | `200` `{ recipe }` |
| POST | `/recipes` | User | recipe body (below) | `201` `{ recipe }` |
| PUT | `/recipes/:id` | Author only | recipe body | `200` `{ recipe }` |
| DELETE | `/recipes/:id` | Author or admin | none | `200` `{ message }` |

Recipe body:

```json
{
  "title": "Dal Tadka",
  "description": "Yellow lentils with a garlic tadka.",
  "ingredients": ["1 cup toor dal", "2 cups water", "Salt to taste"],
  "steps": ["Boil the dal.", "Add the tadka and serve."],
  "category": "Dinner",
  "prepTime": 5,
  "cookTime": 25,
  "servings": 2,
  "imageUrl": "https://example.com/dal.jpg"
}
```

Allowed categories: `Breakfast`, `Lunch`, `Dinner`, `Snack`, `Soup`, `Salad`, `Dessert`. `imageUrl` is optional.

Recipes returned by the API also contain `author: { _id, name }`, `averageRating` and `ratingCount`. These are calculated with a MongoDB aggregation (`$avg`, `$size`, `$lookup`).

Example list response (shortened):

```json
{
  "recipes": [
    {
      "_id": "6740...", "title": "Fluffy Pancakes", "category": "Breakfast",
      "prepTime": 10, "cookTime": 15, "servings": 4, "imageUrl": "https://...",
      "author": { "_id": "6740...", "name": "RecipeHub Sample Kitchen" },
      "averageRating": 4.5, "ratingCount": 2
    }
  ],
  "page": 1, "totalPages": 2, "total": 10
}
```

### Ratings, comments and reports

| Method | Route | Access | Request body | Success response |
| --- | --- | --- | --- | --- |
| POST | `/recipes/:id/rate` | User | `{ value }` (whole number 1 to 5) | `200` `{ averageRating, ratingCount, myRating }` |
| GET | `/recipes/:id/comments` | Public | none | `200` `{ comments }` (each has `user.name`, `text`, `createdAt`) |
| POST | `/recipes/:id/comments` | User | `{ text }` (up to 500 characters) | `201` `{ comment }` |
| DELETE | `/recipes/:id/comments/:commentId` | Commenter or admin | none | `200` `{ message }` |
| POST | `/recipes/:id/report` | User | `{ reason }` (up to 300 characters) | `201` `{ message }` |

A user has only one rating per recipe. Rating again updates the old rating. A user cannot report their own recipe, and can report a recipe only once.

### Favourites

| Method | Route | Access | Success response |
| --- | --- | --- | --- |
| GET | `/favourites` | User | `200` `{ recipes }` |
| POST | `/favourites/:recipeId` | User | `200` `{ favourites }` (array of recipe ids) |
| DELETE | `/favourites/:recipeId` | User | `200` `{ favourites }` |

### Weekly meal planner

| Method | Route | Access | Request body | Success response |
| --- | --- | --- | --- | --- |
| GET | `/mealplan` | User | none | `200` `{ entries }` |
| PUT | `/mealplan` | User | `{ day, mealType, recipeId }` | `200` `{ entries }` |
| DELETE | `/mealplan/:day/:mealType` | User | none | `200` `{ entries }` |

`day` is `Monday` to `Sunday`. `mealType` is `Breakfast`, `Lunch` or `Dinner`. Setting a day and meal that is already planned replaces the old recipe. Each entry looks like:

```json
{ "_id": "6740...", "day": "Monday", "mealType": "Lunch",
  "recipe": { "_id": "6740...", "title": "Chana Masala", "imageUrl": "https://...", "category": "Lunch", "cookTime": 30 } }
```

### Admin (admin role only, other users get 403)

| Method | Route | Purpose | Success response |
| --- | --- | --- | --- |
| GET | `/admin/reports` | List recipes that have reports, with the reasons | `200` `{ recipes }` |
| DELETE | `/admin/reports/:recipeId` | Dismiss: keep the recipe, clear its reports | `200` `{ message }` |
| DELETE | `/admin/recipes/:recipeId` | Remove the reported recipe (also removes its comments, favourites and meal plan entries) | `200` `{ message }` |

### Other

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Returns `{ "status": "ok" }` to check the server is running |

## Postman collection

The file `postman/RecipeHub.postman_collection.json` contains all 30 API requests, grouped by feature, with saved test checks.

1. Open Postman and click **Import**.
2. Choose `postman/RecipeHub.postman_collection.json`.
3. Open the collection, then its **Variables** tab. The `baseUrl` is already set to the Render link. For a local server, change it to `http://localhost:5000/api`.
4. Click **Run** (Collection Runner) and run the whole collection. Or send the requests one by one from top to bottom.

Login requests save the JWT tokens into collection variables automatically, so you do not have to copy any token. The collection creates its own test recipes and deletes them at the end, so the sample data is not changed. Run `npm run seed` first on a new database, because the collection logs in with the demo and admin accounts. If the Render server is asleep, open the health check link first.

**Collection run against the deployed API (all requests and tests passed):**

![Postman collection run](postman/collection_screenshot.png)

## Database design (ER diagram)

RecipeHub uses 4 MongoDB collections: `users`, `recipes`, `comments` and `mealplans`. Ratings and reports are stored inside each recipe document. Meal plan entries are stored inside each meal plan document. They are shown as separate boxes below to make the relationships clear.

![RecipeHub ER diagram](docs/er-diagram.png)

**Relationships in simple words**

- One user can write many recipes. Each recipe has one author.
- One user can post many comments. One recipe can have many comments.
- Users and recipes are linked many-to-many through favourites.
- A rating belongs to one user and one recipe. A user can rate a recipe only once.
- A report belongs to one user and one recipe. A user can report a recipe only once.
- Each user has at most one meal plan. A meal plan has many entries, and each entry points to one recipe.

**Schema summary**

| Collection | Fields |
| --- | --- |
| `users` | name, email (unique), password (hashed), role, favourites, refreshTokens (hashed), createdAt, updatedAt |
| `recipes` | title, description, ingredients, steps, category, prepTime, cookTime, servings, imageUrl, author, ratings, reports, isSample, createdAt, updatedAt |
| `comments` | recipe, user, text, createdAt, updatedAt |
| `mealplans` | user (unique), entries (day, mealType, recipe) |

### Indexes

Indexes make the most common queries fast. Mongoose creates them automatically when the server starts.

| Collection | Index | Used for |
| --- | --- | --- |
| `users` | `email` (unique) | Login and preventing duplicate accounts |
| `recipes` | `category` + `createdAt` (descending) | Category filter, newest recipes first |
| `recipes` | `author` + `createdAt` (descending) | "My recipes" on the profile page |
| `recipes` | `title` | Searching by recipe name |
| `comments` | `recipe` + `createdAt` (descending) | Loading a recipe's comments, newest first |
| `mealplans` | `user` (unique) | One meal plan per user, fast lookup |

Other database features used: schema validation in the Mongoose models, references between collections (`author`, `user`, `recipe`), and aggregation pipelines (`$match`, `$sort`, `$skip`, `$limit`, `$addFields`, `$lookup`) for ratings and pagination.

## Deployment

The app is deployed in three parts:

| Part | Service | Settings |
| --- | --- | --- |
| Database | MongoDB Atlas (free M0 cluster) | Network Access allows `0.0.0.0/0` so Render can connect |
| Backend | Render (Web Service) | Root Directory `backend`, Build `npm install`, Start `npm start` |
| Frontend | Vercel | Root Directory `frontend`, Framework Vite |

**Environment variables on Render**

| Variable | Value |
| --- | --- |
| `MONGO_URI` | MongoDB Atlas connection string (ends with `/recipehub`) |
| `JWT_SECRET` | a long random secret |
| `CLIENT_URL` | `https://recipehub-opal.vercel.app` (no `/` at the end) |

**Environment variable on Vercel**

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | `https://recipehub-api-xqzc.onrender.com/api` |

Vercel only reads `VITE_API_URL` while building, so redeploy after changing it. The file `frontend/vercel.json` makes page refreshes work with React Router.

To load the sample data into the Atlas database, put the Atlas string in `backend/.env` and run `npm run seed` from the `backend` folder.

## Notes for the viva

- **Password security:** `authController.js` hashes passwords with `bcrypt.hash` before saving, and checks them with `bcrypt.compare` at login. The `password` field has `select: false` so it is never returned by queries.
- **JWT flow:** login returns an access token (15 minutes) and a refresh token (7 days). The frontend saves both in `localStorage`, and `services/api.js` sends the access token in the `Authorization: Bearer` header. If the API answers `401`, `api.js` calls `/auth/refresh` once, saves the new tokens and repeats the request. If several requests fail together, only one refresh is sent. `middleware/auth.js` verifies it and sets `req.user`.
- **Refresh token security:** refresh tokens are rotated (each one works only once) and only their SHA-256 hash is stored in the `users` collection. Logout deletes the hash, so a copied refresh token cannot be used afterwards.
- **Rate limiting and security headers:** `middleware/rateLimit.js` uses `express-rate-limit` to allow only 10 failed login or register attempts per IP every 15 minutes (successful logins are not counted), which stops password guessing. `/auth/refresh` has a looser limit of 30 per 15 minutes. `helmet` in `server.js` adds security headers to every response. `trust proxy` is set so the limiter sees each visitor's real IP behind Render's proxy.
- **Roles:** `adminOnly` middleware checks `req.user.role`. New accounts are always `user`. Only the seed script creates an admin. The frontend also hides admin links, but the real protection is on the backend.
- **Aggregation:** `utils/recipeStages.js` uses `$addFields` with `$avg` and `$size` to calculate average rating and rating count, and `$lookup` to attach the author name.
- **One rating per user:** ratings are stored inside the recipe. `rateRecipe` looks for an existing rating by that user and updates it instead of adding another.
- **Pagination:** `getRecipes` uses `countDocuments` for the total and `$skip` / `$limit` in the aggregation for the current page.
- **Context API:** `AuthContext.jsx` holds the logged-in user and the `login`, `register` and `logout` functions. `useAuth` is a small hook to read it.
- **Deleting a recipe** also removes its comments, favourites and meal plan entries (`removeRecipeEverywhere` in `recipeController.js`).

## Troubleshooting

- **"MongoDB connection failed":** MongoDB is not running, or `MONGO_URI` is wrong.
- **"Missing MONGO_URI or JWT_SECRET":** you have not created `backend/.env` yet.
- **Frontend shows "Cannot reach the server":** start the backend first and check it is on port 5000.
- **Port already in use:** change `PORT` in `.env` and update the proxy target in `frontend/vite.config.js`.
