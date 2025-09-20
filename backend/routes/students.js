const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Proof = require('../models/Proof');

const router = express.Router();

const uploadDir = path.join(__dirname, '../uploads'); // better outside routes
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage }).single("proof");

router.post('/submit-proof', upload, async (req, res) => {
  try {
    console.log('req.file:', req.file);   
  console.log('req.files:', req.files); 
  console.log('req.body:', req.body);
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded!' });
    }

    const { studentId, reason, description } = req.body;

    if (!studentId || !reason) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const filePath = `/uploads/${req.file.filename}`;

    const proof = new Proof({
      studentId,
      reason,
      description,
      filePath,
    });

    await proof.save();

    res.json({ message: 'Proof uploaded successfully!' });
  } catch (err) {
    console.error('Error saving proof:', err);
    res.status(500).json({ message: 'Upload failed.' });
  }
});

module.exports = router;
