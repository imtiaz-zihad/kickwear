// src/models/TrackSearch.js
// Phone numbers customers typed on the public "Track order" page.
// One row per phone: how often it was searched and when.
const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    phone: { type: String, required: true, unique: true, trim: true },
    searchCount: { type: Number, default: 1 },
    firstSearchedAt: { type: Date, default: Date.now },
    lastSearchedAt: { type: Date, default: Date.now },
    // how many orders existed for this phone at the last search
    lastFoundCount: { type: Number, default: 0 },

    // Admin follow-up
    contacted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Auto-delete after 60 days without a new search
schema.index({ lastSearchedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 60 });

module.exports = mongoose.model("TrackSearch", schema);