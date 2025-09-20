// routes/admin.js
const express = require("express");
const router = express.Router();
const User = require("../models/User"); 
const AttendanceProof = require("../models/AttendanceProof"); 
// ✅ 1. Get low attendance students (<75%)
router.get("/students/low-attendance", async (req, res) => {
  try {
    const students = await User.find({ role: "student", attendance: { $lt: 75 } });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 2. Get all faculty (professors)
router.get("/faculty", async (req, res) => {
  try {
    const faculty = await User.find({ role: "professor" }).populate("assignedStudents", "firstName lastName email attendance");
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 3. Assign mentor to selected students (basic way)
router.post("/students/assign-mentor", async (req, res) => {
  const { studentIds, mentor } = req.body;

  if (!studentIds || !mentor) {
    return res.status(400).json({ error: "Student IDs and mentor are required" });
  }

  try {
    await User.updateMany(
      { _id: { $in: studentIds } },
      { $set: { mentor } }
    );
    await User.findByIdAndUpdate(
      mentor,
      {$addToSet: {assignedStudents: {$each:studentIds}}},
      { new: true }
      
    );
    res.json({ message: "Mentor assigned successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 4. Assign students directly to professor (advanced way)
router.post("/assign-mentor", async (req, res) => {
  try {
    const { professorId, studentIds } = req.body;

    const professor = await User.findById(professorId);
    if (!professor || professor.role !== "professor") {
      return res.status(404).json({ message: "Professor not found" });
    }

    // assign students to professor
    professor.assignedStudents = studentIds;
    await professor.save();

    res.json({ message: "Mentor assigned successfully", professor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 5. Add new professor
router.post("/faculty", async (req, res) => {
  try {
    const { name, email, password, department } = req.body;

    const [firstName, ...lastParts] = name.split(" ");
    const lastName = lastParts.join(" ") || "";

    let newFaculty;

    if (email && password) {
      // Case 1: Manual input (from request body)
      newFaculty = new User({
        firstName,
        lastName,
        email,
        password, // ⚠️ hash this in production
        role: "professor",
        department,
      });
    } else {
      // Case 2: Auto-generate if no email provided
      newFaculty = new User({
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}${Date.now()}@college.com`,
        password: "default123", // ⚠️ temp password
        role: "professor",
      });
    }

    await newFaculty.save();
    res.json(newFaculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 6. Remove student
router.delete("/students/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Student removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ 7. Remove faculty
router.delete("/faculty/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Faculty removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/attendance/submit-proof/all", async (req, res) => {
  try {
    const submissions = await AttendanceProof.find().sort({ submittedAt: -1 });
    res.json(submissions);
  } catch (err) {
    console.error("Error fetching submissions:", err);
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
