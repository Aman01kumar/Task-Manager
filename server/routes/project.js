import express from "express";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import { verifyToken } from "../middleware/auth.js";
import { isAdmin } from "../middleware/isAdmin.js";

const router = express.Router();

router.post("/", verifyToken, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Project name is required"
      });
    }

    const project = await Project.create({
      name,
      createdBy: req.user.id
    });

    return res.status(201).json(project);

  } catch (err) {
    console.error("Create project error:", err.message);
    return res.status(500).json({
      message: "Failed to create project"
    });
  }
});


router.get("/", verifyToken, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("members", "name")
      .sort({ createdAt: -1 });

    return res.json(projects);

  } catch (err) {
    console.error("Fetch projects error:", err.message);
    return res.status(500).json({
      message: "Failed to fetch projects"
    });
  }
});


router.delete("/:id", verifyToken, isAdmin, async (req, res) => {

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid project ID"
      });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    await project.deleteOne();

    return res.json({
      message: "Project deleted successfully"
    });

  } catch (err) {
    console.error("Delete project error:", err.message);
    return res.status(500).json({
      message: "Failed to delete project"
    });
  }
});

export default router;