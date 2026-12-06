require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorHandler");

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

connectDB();

const app = express();
// Render sits in front of the app as a proxy. This lets Express read the visitor's real IP,
// which the rate limiter needs (otherwise every visitor would look like the same IP).
app.set("trust proxy", 1);
// helmet adds security headers to every response (e.g. stops the API being framed or MIME-sniffed).
// "cross-origin" lets the Vercel frontend, which is on a different domain, read the responses.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/recipes", require("./routes/recipeRoutes"));
app.use("/api/favourites", require("./routes/favouriteRoutes"));
app.use("/api/mealplan", require("./routes/mealPlanRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
