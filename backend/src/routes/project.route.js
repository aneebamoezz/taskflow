import express from "express";
import { createProject, deleteProject, getAllProject, updateProject } from "../controllers/project.controller.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, getAllProject);
router.post("/", protect, createProject);
router.put("/:id", protect, updateProject);
router.delete("/:id", protect, deleteProject);

export default router;