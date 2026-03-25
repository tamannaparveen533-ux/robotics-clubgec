const express = require("express");
const nodemailer = require("nodemailer");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const { body, validationResult } = require("express-validator");
const { generateUpcomingEvents, isOverlapping } = require("./eventUtils");

const app = express();

// --- SECURITY MIDDLEWARE ---
app.use(helmet({
    contentSecurityPolicy: false,
}));
app.use(cors({
    origin: true,
    credentials: true
}));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Session Management
app.use(session({
    secret: 'robo-club-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Rate Limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { message: "Too many attempts. Please try again after 15 minutes." }
});

// --- CONFIGURATION ---
const AUTHORIZED_ADMINS = [
    "ayushbar7970@gmail.com",
    "chiranjivirai2005@gmail.com",
    "rishabhgupta841437@gmail.com",
    "khushikumari201280@gmail.com",
    "aniketsinha15973@gmail.com",
    "stutipriya183@gmail.com",
    "tamannaparveen533@gmail.com"
];

const SHARED_PASS = "Tamanna@156";
const ADMIN_HASH = bcrypt.hashSync(SHARED_PASS, 10);

const USERS_FILE = path.join(__dirname, "users.json");
const EVENTS_FILE = path.join(__dirname, "events.json");

// --- UTILS ---
const readJSON = (file) => {
    if (!fs.existsSync(file)) return [];
    try {
        return JSON.parse(fs.readFileSync(file));
    } catch (e) { return []; }
};
const writeJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// --- MIDDLEWARE ---
const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) return next();
    res.status(401).json({ message: "Please login to continue." });
};

const isAdmin = (req, res, next) => {
    if (req.session && req.session.role === 'admin') return next();
    res.status(403).json({ message: "Unauthorized access. Admin only." });
};

const isStudent = (req, res, next) => {
    if (req.session && req.session.role === 'student') return next();
    res.status(403).json({ message: "Unauthorized access. Student only." });
};

// --- AUTH ROUTES ---

// Request Password Reset
app.post("/api/forgot-password", authLimiter, (req, res) => {
    const { email } = req.body;
    const users = readJSON(USERS_FILE);
    const user = users.find(u => u.email === email);
    
    if (!user && !AUTHORIZED_ADMINS.includes(email)) {
        return res.status(404).json({ message: "Email not found." });
    }

    // In production, send email with token
    console.log(`[SIMULATION] Password reset requested for: ${email}`);
    res.json({ message: "Password reset link sent to your email." });
});

// Student Signup
app.post("/signup", [
    authLimiter,
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('name').trim().escape()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid input provided." });

    const { name, email, password, branch } = req.body;
    
    // 1. Validation
    if (!name || !email || !password) return res.status(400).json({ message: "All fields are required." });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });

    const users = readJSON(USERS_FILE);
    if (users.find(u => u.email === email)) return res.status(400).json({ message: "Email already registered." });

    // 2. Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Create User
    const newUser = {
        id: `std-${Date.now()}`,
        name,
        email,
        password: hashedPassword,
        branch,
        role: 'student',
        isVerified: false,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeJSON(USERS_FILE, users);

    res.status(201).json({ message: "Registration successful! You can now login." });
});

// Login (Combined Student & Admin)
app.post("/login", [
    authLimiter,
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid credentials format." });

    const { email, password, role } = req.body;

    // 1. Check if Admin attempt
    if (role === 'admin') {
        if (AUTHORIZED_ADMINS.includes(email)) {
            const isMatch = await bcrypt.compare(password, ADMIN_HASH);
            if (isMatch) {
                req.session.userId = `adm-${email}`;
                req.session.email = email;
                req.session.role = 'admin';
                return res.json({ message: "Admin Login Successful", redirect: "dashboard.html" });
            }
        }
        return res.status(401).json({ message: "Access Denied: Unauthorized Admin credentials." });
    }

    // 2. Check if Student attempt
    const users = readJSON(USERS_FILE);
    const user = users.find(u => u.email === email && u.role === 'student');

    if (user) {
        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
            req.session.userId = user.id;
            req.session.email = user.email;
            req.session.role = 'student';
            req.session.name = user.name;
            return res.json({ message: "Login Successful", redirect: "student-dashboard.html" });
        }
    }

    res.status(401).json({ message: "Invalid email or password." });
});

app.post("/logout", (req, res) => {
    req.session.destroy();
    res.clearCookie('connect.sid');
    res.json({ message: "Logged out successfully" });
});

app.get("/api/check-session", (req, res) => {
    if (req.session && req.session.userId) {
        res.json({ 
            authenticated: true, 
            user: { 
                email: req.session.email, 
                role: req.session.role,
                name: req.session.name 
            } 
        });
    } else {
        res.status(401).json({ authenticated: false });
    }
});

// --- ADMIN API ---

// Get all students (Admin Only)
app.get("/api/admin/students", isAdmin, (req, res) => {
    const users = readJSON(USERS_FILE).filter(u => u.role === 'student');
    res.json(users);
});

// System Analytics Placeholder
app.get("/api/admin/analytics", isAdmin, (req, res) => {
    const users = readJSON(USERS_FILE);
    const events = readJSON(EVENTS_FILE);
    res.json({
        totalStudents: users.filter(u => u.role === 'student').length,
        totalEvents: events.length,
        upcomingEvents: events.filter(e => e.status !== 'past').length
    });
});

// --- EVENT ROUTES ---

app.get("/api/events", (req, res) => {
    const events = readJSON(EVENTS_FILE);
    res.json(events);
});

app.post("/api/events", isAdmin, (req, res) => {
    const { title, description, date, startTime, endTime, timezone, duration, seats, location, icon } = req.body;
    const events = readJSON(EVENTS_FILE);
    const newEvent = {
        id: Date.now(),
        title, description, date, startTime, endTime, timezone, duration, seats, location, icon,
        status: new Date(date) < new Date() ? 'past' : 'open'
    };

    if (isOverlapping(newEvent, events)) {
        return res.status(400).json({ message: "Event overlaps with an existing schedule." });
    }

    events.push(newEvent);
    writeJSON(EVENTS_FILE, events);
    res.status(201).json(newEvent);
});

// --- STUDENT DASHBOARD API ---
app.get("/api/student/profile", isStudent, (req, res) => {
    const users = readJSON(USERS_FILE);
    const user = users.find(u => u.id === req.session.userId);
    if (!user) return res.status(404).json({ message: "Profile not found" });
    const { password, ...profile } = user;
    res.json(profile);
});

// Static files
app.use(express.static(__dirname));

app.listen(3003, () => {
    console.log("Robotics Club Auth Server running on port 3003");
});
