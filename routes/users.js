const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.use(protect, adminOnly);

function handleDbError(res, error, fallbackMessage) {
  console.error(fallbackMessage, error);

  if (error?.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }

  if (error?.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format" });
  }

  if (error?.code === 11000) {
    const fields = Object.keys(error.keyPattern || error.keyValue || {});
    return res.status(409).json({
      message: fields.length
        ? `Duplicate value for: ${fields.join(", ")}`
        : "Email, student ID, or faculty ID already exists"
    });
  }

  return res.status(500).json({
    message: fallbackMessage,
    detail: error?.message
  });
}

// Create student or faculty (Admin only)
router.post("/", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = "student",
      studentId,
      facultyId
    } = req.body;

    const normalizedRole = String(role).toLowerCase().trim();

    if (!["student", "faculty"].includes(normalizedRole)) {
      return res.status(400).json({
        message: "Role must be either student or faculty"
      });
    }

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required"
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const normalizedStudentId = studentId ? String(studentId).trim() : "";
    const normalizedFacultyId = facultyId ? String(facultyId).trim() : "";

    if (normalizedRole === "student" && !normalizedStudentId) {
      return res.status(400).json({
        message: "Student ID is required for student accounts"
      });
    }

    const duplicateChecks = [{ email: normalizedEmail }];
    if (normalizedStudentId) {
      duplicateChecks.push({ studentId: normalizedStudentId });
    }
    if (normalizedFacultyId) {
      duplicateChecks.push({ facultyId: normalizedFacultyId });
    }

    const existing = await User.findOne({ $or: duplicateChecks });

    if (existing) {
      return res.status(409).json({
        message: "Email, student ID, or faculty ID already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 12);

    const payload = {
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: normalizedRole,
      active: true,
      lastLoginAt: new Date()
    };

    if (normalizedRole === "student") {
      payload.studentId = normalizedStudentId;
    } else if (normalizedFacultyId) {
      payload.facultyId = normalizedFacultyId;
    }

    const createdUser = await User.create(payload);

    return res.status(201).json({
      message: `${
        normalizedRole === "faculty" ? "Faculty" : "Student"
      } account created`,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
        studentId: createdUser.studentId,
        facultyId: createdUser.facultyId,
        active: createdUser.active
      }
    });
  } catch (error) {
    return handleDbError(res, error, "Could not create user");
  }
});

// List users (optional ?role=student|faculty)
router.get("/", async (req, res) => {
  try {
    const filter = { role: { $in: ["student", "faculty"] } };

    if (req.query.role && ["student", "faculty"].includes(req.query.role)) {
      filter.role = req.query.role;
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.json(users);
  } catch (error) {
    return handleDbError(res, error, "Could not load users");
  }
});

// Manually activate or deactivate student or faculty
router.patch("/:id/status", async (req, res) => {
  try {
    const { active } = req.body;

    if (typeof active !== "boolean") {
      return res.status(400).json({
        message: "A valid active status is required"
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: { $in: ["student", "faculty"] }
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (user.role === "student" && user.graduatedAt) {
      return res.status(400).json({
        message: "Graduated student cannot be reactivated here"
      });
    }

    user.active = active;

    if (active) {
      user.deactivatedAt = null;
      user.deactivationReason = null;
      user.lastLoginAt = new Date();
    } else {
      user.deactivatedAt = new Date();
      user.deactivationReason = "manual";
    }

    await user.save();

    return res.json({
      message: "User status updated",
      user
    });
  } catch (error) {
    return handleDbError(res, error, "Could not update user status");
  }
});

// Graduate student and schedule deletion after one year
router.patch("/:id/graduate", async (req, res) => {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      role: "student"
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    if (student.graduatedAt) {
      return res.status(409).json({
        message: "Student is already marked as graduated"
      });
    }

    const graduationDate = new Date();
    const deletionDate = new Date(graduationDate);
    deletionDate.setFullYear(deletionDate.getFullYear() + 1);

    student.active = false;
    student.graduatedAt = graduationDate;
    student.deactivatedAt = graduationDate;
    student.deactivationReason = "graduation";
    student.retentionDeleteAt = deletionDate;

    await student.save();

    return res.json({
      message:
        "Graduation recorded. Account and records are scheduled for deletion after one year.",
      student: {
        id: student._id,
        name: student.name,
        studentId: student.studentId,
        active: student.active,
        graduatedAt: student.graduatedAt,
        retentionDeleteAt: student.retentionDeleteAt
      }
    });
  } catch (error) {
    return handleDbError(res, error, "Could not update graduation status");
  }
});

module.exports = router;