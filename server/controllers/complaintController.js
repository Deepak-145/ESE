const { validationResult } = require("express-validator");
const Complaint = require("../models/Complaint");
const { analyzeComplaint } = require("../utils/aiService");

exports.createComplaint = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, title, description, category, location } = req.body;

    // Best-effort AI enrichment; don't fail the complaint if AI fails.
    let ai = { priority: "", department: "", summary: "", response: "" };
    try {
      ai = await analyzeComplaint({ title, description, category, location });
    } catch (e) {
      console.warn("AI enrichment failed:", e.message);
    }

    const complaint = await Complaint.create({
      user: req.user?._id,
      name,
      email,
      title,
      description,
      category,
      location,
      ai_priority: ai.priority,
      ai_department: ai.department,
      ai_summary: ai.summary,
      ai_response: ai.response,
    });
    res.status(201).json(complaint);
  } catch (err) {
    next(err);
  }
};

exports.getComplaints = async (req, res, next) => {
  try {
    const { category, status, page = 1, limit = 20 } = req.query;
    const q = {};
    if (req.user.role !== "admin") q.user = req.user._id;
    if (category) q.category = category;
    if (status) q.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Complaint.find(q).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Complaint.countDocuments(q),
    ]);
    res.json({ items, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

exports.searchComplaints = async (req, res, next) => {
  try {
    const { location, category } = req.query;
    const q = {};
    if (req.user.role !== "admin") q.user = req.user._id;
    if (location) q.location = { $regex: location, $options: "i" };
    if (category) q.category = category;
    const items = await Complaint.find(q).sort({ createdAt: -1 });
    res.json({ items, total: items.length });
  } catch (err) {
    next(err);
  }
};

exports.getComplaint = async (req, res, next) => {
  try {
    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ message: "Complaint not found" });
    if (req.user.role !== "admin" && String(c.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    res.json(c);
  } catch (err) {
    next(err);
  }
};

exports.updateComplaint = async (req, res, next) => {
  try {
    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ message: "Complaint not found" });

    const isOwner = String(c.user) === String(req.user._id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });

    const updatable = ["status", "title", "description", "category", "location"];
    for (const k of updatable) {
      if (req.body[k] !== undefined) c[k] = req.body[k];
    }
    await c.save();
    res.json(c);
  } catch (err) {
    next(err);
  }
};

exports.deleteComplaint = async (req, res, next) => {
  try {
    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ message: "Complaint not found" });
    const isOwner = String(c.user) === String(req.user._id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });
    await c.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};

exports.stats = async (req, res, next) => {
  try {
    const q = req.user.role === "admin" ? {} : { user: req.user._id };
    const [total, pending, resolved, inProgress, high] = await Promise.all([
      Complaint.countDocuments(q),
      Complaint.countDocuments({ ...q, status: "Pending" }),
      Complaint.countDocuments({ ...q, status: "Resolved" }),
      Complaint.countDocuments({ ...q, status: "In Progress" }),
      Complaint.countDocuments({ ...q, ai_priority: { $in: ["High", "Critical"] } }),
    ]);
    res.json({ total, pending, resolved, inProgress, high });
  } catch (err) {
    next(err);
  }
};
