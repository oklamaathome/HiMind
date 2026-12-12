import express from "express";
import { signChatToken } from "../utils/chatAuth.js";
import User from "../models/User.js";

const router = express.Router();

/* =========================
   REGISTER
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

    /* CHECK USER */
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    /* CREATE USER */
    const newUser = new User({
      name,
      email,
      password,
    });

    await newUser.save();

    /* RESPONSE */
    res.status(201).json({
      success: true,
      message: "Account created successfully ✅",

      user: {
        id: newUser._id,
        chatToken: signChatToken(String(newUser._id)),
        name: newUser.name,
        email: newUser.email,
      },
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server error",
    });

  }
});

/* =========================
   LOGIN
========================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    /* VALIDATION */
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    /* FIND USER */
    const user = await User.findOne({
      email,
      password,
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials ❌",
      });
    }

    /* SUCCESS */
    res.json({
      success: true,
      message: "Login successful ✅",

      user: {
        id: user._id,
        chatToken: signChatToken(String(user._id)),
        name: user.name,
        email: user.email,
      },
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server error",
    });

  }
});

export default router;