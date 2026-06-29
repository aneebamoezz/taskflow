import express from "express";
import protect from "../middleware/auth.js";
import { addComment, createTask, deleteTask, getAllTask, getTaskById, updateTask } from "../controllers/task.js";

const router = express.Router();

router.get("/", protect, getAllTask);
router.get("/:id", protect, getTaskById)
router.post("/", protect, createTask);
router.put("/:id", protect, updateTask);
router.delete("/:id", protect, deleteTask);
router.post("/:id/comments", protect, addComment);

export default router;