const express = require("express");
const prisma = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendOTP } = require("../utils/email");

const router = express.Router();
const JWT_SECRET = "supersecretkey"; // change before deployment
const authMiddleware = require("../middleware/auth");

/* ---------------------------------------------------
   GET CURRENT USER (PROFILE)
--------------------------------------------------- */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const userId = Number(req.user.id);
    console.log("🔍 Fetching profile for User ID:", userId);
    
    if (isNaN(userId)) {
      console.log("❌ Invalid ID in token:", req.user.id);
      return res.status(401).json({ error: "Invalid identity credentials in session" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        profilePic: true
      }
    });

    if (!user) {
      console.log("❌ User not found in database:", userId);
      return res.status(404).json({ error: "Identity profile not found in system" });
    }

    res.json(user);
  } catch (err) {
    console.error("❌ PROFILE SERVER ERROR:", err);
    res.status(500).json({ 
      error: `Internal Execution Error: ${err.message}`,
      details: err.stack
    });
  }
});

/* ---------------------------------------------------
   UPDATE PROFILE PHOTO
--------------------------------------------------- */
router.post("/profile-pic", authMiddleware, async (req, res) => {
  try {
    const { profilePic } = req.body;
    await prisma.user.update({
      where: { id: req.user.id },
      data: { profilePic }
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------------------------------------------
   REGISTER USER (SENDS OTP TO EMAIL)
--------------------------------------------------- */
router.post("/register", async (req, res) => {
  try {
    console.log("Register request:", req.body);

    const { name, email, phone, password } = req.body;

    // VALIDATE INPUT
    if (!name || !email || !phone || !password) {
      return res.json({ error: "All fields are required" });
    }

    // CHECK EMAIL UNIQUE
    const existsEmail = await prisma.user.findUnique({
      where: { email }
    });
    if (existsEmail) {
      return res.json({ error: "Email already registered" });
    }

    // CHECK PHONE EXISTS (use findFirst only)
    const existsPhone = await prisma.user.findFirst({
      where: { phone }
    });
    if (existsPhone) {
      return res.json({ error: "Phone already registered" });
    }

    // HASH PASSWORD
    const hashed = await bcrypt.hash(password, 10);

    // CREATE USER (NOT VERIFIED, NOT APPROVED)
    await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashed,
        role: "WORKER",
        verified: false,
        approved: false
      }
    });

    // GENERATE OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // SAVE OTP IN DB
    await prisma.oTP.create({
      data: { email, code: otp }
    });

    // SEND OTP MAIL
    await sendOTP(email, otp);

    return res.json({ message: "OTP sent to your email" });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
});


/* ---------------------------------------------------
   VERIFY OTP
--------------------------------------------------- */
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const record = await prisma.oTP.findFirst({
      where: { email, code: otp }
    });

    if (!record) {
      return res.json({ error: "Invalid OTP" });
    }

    // MARK USER VERIFIED
    await prisma.user.update({
      where: { email },
      data: { verified: true }
    });

    // DELETE OTP
    await prisma.oTP.deleteMany({ where: { email } });

    return res.json({ message: "OTP verified. Waiting for owner approval." });

  } catch (err) {
    console.error("OTP VERIFY ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
});


/* ---------------------------------------------------
   OWNER — LIST USERS WAITING FOR APPROVAL
--------------------------------------------------- */
router.get("/pending-users", async (req, res) => {
  const users = await prisma.user.findMany({
    where: {
      verified: true,
      approved: false
    }
  });

  res.json(users);
});


/* ---------------------------------------------------
   OWNER — APPROVE USER
--------------------------------------------------- */
router.post("/approve/:id", async (req, res) => {
  const userId = Number(req.params.id);

  await prisma.user.update({
    where: { id: userId },
    data: { approved: true }
  });

  res.json({ message: "User approved successfully" });
});

/* ---------------------------------------------------
   LOGIN (Verification + Approval check)
--------------------------------------------------- */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.json({ error: "Invalid credentials" });

  // Check password
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.json({ error: "Invalid credentials" });

  // Check OTP verification
  if (!user.verified) {
    return res.json({ error: "Please verify OTP first" });
  }

  // Check owner approval
  if (!user.approved) {
    return res.json({ error: "Your account is waiting for owner approval" });
  }

  // Create JWT
  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  // IMPORTANT — Send userId so frontend can store it
  res.json({ 
  message: "Login successful", 
  token, 
  role: user.role,
  user: {
    id: user.id,
    name: user.name,
    email: user.email
  }
});

});


/* ---------------------------------------------------
   GET APPROVED WORKERS (For task assignment)
--------------------------------------------------- */
router.get("/all-workers", async (req, res) => {
  const workers = await prisma.user.findMany({
    where: {
      role: "WORKER",
      approved: true
    },
    select: {
      id: true,
      name: true,
      email: true
    }
  });

  res.json(workers);
});

// FORGOT PASSWORD (SENDS OTP TO EMAIL)

router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.json({ error: "User not found" });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  await prisma.oTP.create({
    data: {
      email,
      code: otp
    }
  });

  await sendOTP(email, otp);

  res.json({ message: "OTP sent to your email" });
});

//PASSWORD RESET (VERIFIES OTP AND UPDATES PASSWORD)

router.post("/reset-password", async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const record = await prisma.oTP.findFirst({
    where: { email, code: otp }
  });

  if (!record) return res.json({ error: "Invalid OTP" });

  const hashed = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { email },
    data: { password: hashed }
  });

  await prisma.oTP.deleteMany({ where: { email } });

  res.json({ message: "Password reset successful" });
});



module.exports = router;
