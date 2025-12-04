// routes/admin.js
const express = require("express");
const router = express.Router();
const User = require("../models/User"); 
const AttendanceProof = require("../models/AttendanceProof"); 

router.get("/students/low-attendance", async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("firstName lastName attendance mentor");
    res.json(students);
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).json({ message: "Error fetching students" });
  }
});



router.get("/faculty", async (req, res) => {
  try {
    const faculty = await User.find({ role: "professor" }).populate("assignedStudents", "firstName lastName email attendance");
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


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


router.post("/assign-mentor", async (req, res) => {
  try {
    const { professorId, studentIds } = req.body;

    const professor = await User.findById(professorId);
    if (!professor || professor.role !== "professor") {
      return res.status(404).json({ message: "Professor not found" });
    }


    professor.assignedStudents = studentIds;
    await professor.save();

    res.json({ message: "Mentor assigned successfully", professor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/faculty", async (req, res) => {
  try {
    const { name, email, password, department } = req.body;

    const [firstName, ...lastParts] = name.split(" ");
    const lastName = lastParts.join(" ") || "";

    let newFaculty;

    if (email && password) {
      newFaculty = new User({
        firstName,
        lastName,
        email,
        password, 
        role: "professor",
        department,
      });
    } else {
      
      newFaculty = new User({
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}${Date.now()}@college.com`,
        password: "default123", 
        role: "professor",
      });
    }

    await newFaculty.save();
    res.json(newFaculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.delete("/students/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Student removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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
