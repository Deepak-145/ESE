const mongoose = require("mongoose");

const ComplaintSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: {
      type: String,
      required: true,
      enum: ["Water", "Electricity", "Sanitation", "Roads", "Public Safety", "Other"],
      default: "Other",
    },
    location: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved", "Rejected"],
      default: "Pending",
    },
    ai_priority: { type: String, enum: ["Low", "Medium", "High", "Critical", ""], default: "" },
    ai_department: { type: String, default: "" },
    ai_summary: { type: String, default: "" },
    ai_response: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Complaint", ComplaintSchema);
