const express = require("express");
const Assignment = require("../models/Assignment");
<<<<<<< HEAD
const { protect, adminOnly } = require("../middleware/auth");
=======
const { protect, facultyOrAdmin } = require("../middleware/auth");
>>>>>>> 49422e7 (updated users)

const router = express.Router();

router.use(protect);

// All logged-in users can view active assignments
router.get("/", async (req, res) => {
  try {
    const assignments = await Assignment.find({ active: true })
      .populate("createdBy", "name")
      .sort({ deadline: 1 });

    res.json(assignments);
  } catch (error) {
    console.error("Load assignments error:", error);
    res.status(500).json({
      message: "Could not load assignments"
    });
  }
});

<<<<<<< HEAD
// Admin creates assignment
router.post("/", adminOnly, async (req, res) => {
=======
// Faculty (and Admin override) creates assignment + deadline
router.post("/", facultyOrAdmin, async (req, res) => {
>>>>>>> 49422e7 (updated users)
  try {
    const { title, description, deadline } = req.body;
    const selectedDeadline = new Date(deadline);

    if (
      !title?.trim() ||
      !deadline ||
      Number.isNaN(selectedDeadline.getTime())
    ) {
      return res.status(400).json({
        message: "Please enter a title and valid deadline."
      });
    }

<<<<<<< HEAD
    if (selectedDeadline < new Date()) {
=======
    if (selectedDeadline <= new Date()) {
>>>>>>> 49422e7 (updated users)
      return res.status(400).json({
        message: "Please select a future deadline."
      });
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: description || "",
      deadline: selectedDeadline,
      createdBy: req.user._id
    });

    res.status(201).json(assignment);
  } catch (error) {
    console.error("Create assignment error:", error);
    res.status(500).json({
      message: "Could not create assignment"
    });
  }
});

<<<<<<< HEAD
// Admin edits an assignment and its deadline
router.patch("/:id", adminOnly, async (req, res) => {
  try {
    const { title, description, deadline } = req.body;

=======
// Faculty (and Admin override) edits an assignment and its deadline
router.patch("/:id", facultyOrAdmin, async (req, res) => {
  try {
    const { title, description, deadline } = req.body;
>>>>>>> 49422e7 (updated users)
    const updates = {};

    if (typeof title === "string") {
      if (!title.trim()) {
        return res.status(400).json({
          message: "Assignment title cannot be empty."
        });
      }
<<<<<<< HEAD

=======
>>>>>>> 49422e7 (updated users)
      updates.title = title.trim();
    }

    if (typeof description === "string") {
      updates.description = description;
    }

    if (deadline !== undefined) {
      const selectedDeadline = new Date(deadline);

      if (!deadline || Number.isNaN(selectedDeadline.getTime())) {
        return res.status(400).json({
          message: "Please provide a valid deadline."
        });
      }

      updates.deadline = selectedDeadline;
    }

    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found"
      });
    }

    res.json({
      message: "Assignment updated successfully",
      assignment
    });
  } catch (error) {
    console.error("Update assignment error:", error);
    res.status(500).json({
      message: "Could not update assignment"
    });
  }
});

<<<<<<< HEAD
// Admin activates or deactivates an assignment
router.patch("/:id/status", adminOnly, async (req, res) => {
=======
// Faculty (and Admin override) activates or deactivates an assignment
router.patch("/:id/status", facultyOrAdmin, async (req, res) => {
>>>>>>> 49422e7 (updated users)
  try {
    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      { active: Boolean(req.body.active) },
      { new: true }
    );

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found"
      });
    }

    res.json(assignment);
  } catch (error) {
    console.error("Update assignment status error:", error);
    res.status(500).json({
      message: "Could not update assignment"
    });
  }
});

module.exports = router;