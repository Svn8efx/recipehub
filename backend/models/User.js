const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 50 },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    // select: false means the hashed password is not returned unless we ask for it
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Recipe" }],
    // SHA-256 hashes of the refresh tokens that are currently valid (never the tokens themselves)
    refreshTokens: { type: [String], select: false, default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
