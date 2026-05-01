import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { verifyToken } from "../middleware/auth.js";
import { isAdmin } from "../middleware/isAdmin.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const role = email.toLowerCase() === "admin@gmail.com" ? "admin" : "member";

    await User.create({
      name,
      email,
      password,
      role,
    });

    return res.status(201).json({
      message: "User created successfully",
    });
  } catch (err) {
    console.error("Register error:", err.message);
    return res.status(500).json({
      message: "Server error during registration",
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: req.body.email }).select(
      "+password",
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    return res.json({
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({
      message: "Server error during login",
    });
  }
});

router.get("/users", verifyToken, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select("name email role createdAt");

    return res.json(users);
  } catch (err) {
    console.error("Get users error:", err.message);
    return res.status(500).json({
      message: "Failed to fetch users",
    });
  }
});

export default router;
