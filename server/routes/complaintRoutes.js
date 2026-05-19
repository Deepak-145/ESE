const express = require("express");
const { body } = require("express-validator");
const {
  createComplaint,
  getComplaints,
  getComplaint,
  updateComplaint,
  deleteComplaint,
  searchComplaints,
  stats,
} = require("../controllers/complaintController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/stats", stats);
router.get("/search", searchComplaints);

router.route("/")
  .get(getComplaints)
  .post(
    [
      body("name").trim().notEmpty(),
      body("email").isEmail(),
      body("title").trim().notEmpty(),
      body("description").trim().isLength({ min: 5 }),
      body("category").notEmpty(),
      body("location").trim().notEmpty(),
    ],
    createComplaint
  );

router.route("/:id")
  .get(getComplaint)
  .put(updateComplaint)
  .delete(deleteComplaint);

module.exports = router;
