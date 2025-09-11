const express = require("express");
const multer = require("multer");
const path = require("path");
const AttendanceProof = require("../models/AttendanceProof"); // ✅ use the same name
const router = express.Router();

// Set storage engine
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "_" + file.originalname);
  },
});

// File filter (optional)
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only JPG, PNG, PDF allowed."), false);
  }
};

const upload = multer({ storage, fileFilter }).single("proof");

// POST route – Save file + DB record
router.post("/", (req, res) => {
  upload(req, res, async function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(500).json({ message: err.message });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }

    console.log("req.file:", req.file);
    console.log("req.body:", req.body);

    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    try {
      const submission = new AttendanceProof({
        studentId: req.body.studentId,
        reason: req.body.reason,
        description: req.body.description || "",
        proofPath: req.file.filename,
      });

      await submission.save();
      res.json({ message: "File uploaded successfully!", submission });
    } catch (saveErr) {
      console.error("Error saving submission:", saveErr);
      res.status(500).json({ message: "Error saving submission" });
    }
  });
});

// GET all submissions
router.get("/all", async (req, res) => {
  try {
    const submissions = await AttendanceProof.find().sort({ submittedAt: -1 });
    res.json(submissions);
  } catch (err) {
    console.error("Error fetching submissions:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
