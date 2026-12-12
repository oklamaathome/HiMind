const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Professional = require("../models/Professional");

/* =========================
   GENERATE JWT
========================= */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    "secretkey",
    {
      expiresIn: "1d",
    }
  );
};

/* =========================
   REGISTER PROFESSIONAL
========================= */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    /* VALIDATION */
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    /* CHECK EXISTING */
    const existingUser =
      await Professional.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Professional already exists",
      });
    }

    /* HASH PASSWORD */
    const hashedPassword =
      await bcrypt.hash(password, 10);

    /* CREATE USER */
    const user = await Professional.create({
      name,
      email,
      password: hashedPassword,
    });

    /* TOKEN */
    const token = generateToken(user);

    /* RESPONSE */
    res.status(201).json({
      success: true,
      message: "Professional account created 🌿",

      token,

      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

/* =========================
   LOGIN PROFESSIONAL
========================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    /* VALIDATION */
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }

    /* FIND USER */
    const user =
      await Professional.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email",
      });
    }

    /* CHECK PASSWORD */
    const match =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Invalid password",
      });
    }

    /* TOKEN */
    const token = generateToken(user);

    /* RESPONSE */
    res.json({
      success: true,
      message: "Login successful 🌿",

      token,

      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

module.exports = router;