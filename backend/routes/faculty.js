// routes/faculty.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");

// GET professor details + assigned students
router.get("/me", async (req, res) => {
  try {
    // ⚠️ For now, assume professor's email is passed in query (since no auth)
    const { email } = req.query; 

    const professor = await User.findOne({ email, role: "professor" })
      .populate("assignedStudents", "firstName lastName email department attendance studentId");

    if (!professor) {
      return res.status(404).json({ message: "Professor not found" });
    }

    res.json(professor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
