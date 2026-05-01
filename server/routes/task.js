import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import { verifyToken } from "../middleware/auth.js";
import { isAdmin } from "../middleware/isAdmin.js";

const router = express.Router();

router.post("/", verifyToken, async (req, res, next) => {
  console.log("Route reached. User:", req.user);
  try {
    const { title, project } = req.body;

    if (!title || !project) {
      return res.status(400).json({
        message: "Title and Project are required",
      });
    }

    const task = await Task.create({
      ...req.body,
      createdBy: req.user.id,
    });

    return res.status(201).json(task);
  } catch (err) {
    console.error("Create task error:", err.message);

    if (err.message === "Due date cannot be in the past") {
      return res.status(400).json({ message: err.message });
    }

    return res.status(500).json({ message: "Failed to create task" });
  }
});

router.get("/", verifyToken, async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("assignedTo", "name email")
      .populate("project", "name")
      .sort({ createdAt: -1 });

    return res.json(tasks);
  } catch (err) {
    console.error("Fetch tasks error:", err.message);
    return res.status(500).json({
      message: "Failed to fetch tasks",
    });
  }
});

router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const allowed = ["status", "title", "description", "dueDate", "assignedTo"];

    const updates = {};

    for (let key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const task = await Task.findByIdAndUpdate(id, updates, { new: true });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    return res.json(task);
  } catch (err) {
    console.error("Update task error:", err.message);
    return res.status(500).json({
      message: "Failed to update task",
    });
  }
});

router.delete("/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    await task.deleteOne();

    return res.json({
      message: "Task deleted successfully",
    });
  } catch (err) {
    console.error("Delete task error:", err.message);
    return res.status(500).json({
      message: "Failed to delete task",
    });
  }
});

export default router;
