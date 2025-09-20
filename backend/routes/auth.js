const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { body, validationResult } = require("express-validator");

// -------------------- CAPTCHA --------------------
function generateCaptcha() {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const question = `What is ${a} + ${b}?`;
    const answer = a + b;
    const token = Buffer.from(`${a},${b}`).toString('base64');
    return { question, token, answer };
}

router.get('/captcha', (req, res) => {
    const { question, token } = generateCaptcha();
    res.json({ question, token });
});

// -------------------- VALIDATION --------------------
const validateSignup = [
    body("firstName").isString().notEmpty().withMessage("First name is required"),
    body("lastName").isString().notEmpty().withMessage("Last name is required"),
    body("email").isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("role").isString().notEmpty().withMessage("Role is required"),
    body("studentId").optional().isString(),
    body("department").optional().isString(),
    body("captchaAnswer").notEmpty().withMessage("Captcha answer is required"),
    body("captchaToken").notEmpty().withMessage("Captcha token is required"),
];

const validateLogin = [
    body("email").isString().notEmpty(),
    body("password").isString().notEmpty(),
    body("captchaAnswer").notEmpty(),
    body("captchaToken").notEmpty(),
];

// -------------------- REGISTER --------------------
router.post("/register", validateSignup, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

        const { firstName, lastName, email, password, role, studentId, department, captchaAnswer, captchaToken } = req.body;

        const decoded = Buffer.from(captchaToken, 'base64').toString();
        const [a, b] = decoded.split(',').map(Number);
        if (parseInt(captchaAnswer) !== a + b) return res.status(400).json({ error: "Invalid captcha answer" });

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ error: "User already exists" });

        user = new User({ firstName, lastName, email, password, role, studentId, department });
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

        res.status(201).json({
            message: "User created successfully",
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                studentId: user.studentId,
                department: user.department
            },
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: "Server error", error: err.message });
    }
});

// -------------------- LOGIN --------------------
router.post("/login", validateLogin, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

        const { email, password, captchaAnswer, captchaToken } = req.body;

        const decoded = Buffer.from(captchaToken, 'base64').toString();
        const [a, b] = decoded.split(',').map(Number);
        if (parseInt(captchaAnswer) !== a + b) return res.status(400).json({ error: "Invalid captcha answer" });

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ error: "Invalid credentials" });

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return res.status(401).json({ error: "Invalid credentials" });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

        res.json({
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                studentId: user.studentId,
                department: user.department,
                attendance: user.attendance 
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// -------------------- GET ALL USERS --------------------
router.get("/users", async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: "Server error", error: err.message });
    }
});

// -------------------- GET LOGGED-IN USER (/me) --------------------
router.get("/me", async (req, res) => {
    try {
        const raw = req.header("Authorization");
        const token = raw?.startsWith("Bearer ") ? raw.replace("Bearer ", "") : null;
        if (!token) return res.status(401).json({ message: "Token required" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password").populate("mentor", "firstName lastName email department");
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            studentId: user.studentId || "N/A",
            department: user.department || "N/A",
            attendance: user.attendance || 0,
             mentor: user.mentor ? {
        id: user.mentor._id,
        firstName: user.mentor.firstName,
        lastName: user.mentor.lastName,
        email: user.mentor.email,
        department: user.mentor.department
             }:null
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

module.exports = router;
