
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const AttendanceProof = require("../models/AttendanceProof");

router.get("/me", async (req, res) => {
  try {
    const faculty = await User.findOne({ email: req.query.email, role: "professor" })
      .populate("assignedStudents", "firstName lastName email attendance department studentId");

    if (!faculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    const studentIds = faculty.assignedStudents.map(s => s.studentId);
    const proofs = await AttendanceProof.find({ studentId: { $in: studentIds } });

    const studentsWithProofs = faculty.assignedStudents.map(student => {
      const studentProofs = proofs.filter(p => p.studentId === student.studentId);
      return {
        ...student.toObject(),
        attendanceProofs: studentProofs
      };
    });

    const facultyData = {
      ...faculty.toObject(),
      assignedStudents: studentsWithProofs
    };

    res.json(facultyData);
  } catch (err) {
    console.error("Error fetching faculty data:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
