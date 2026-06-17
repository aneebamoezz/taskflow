import express from "express";
import protect from "../middleware/auth.js";
import { createTask, deleteTask, getAllTask, updateTask } from "../controllers/task.js";

const router = express.Router();

router.get("/", protect, getAllTask);
router.post("/", protect, createTask);
router.put("/:id", protect, updateTask);
router.delete("/:id", protect, deleteTask);

export default router;