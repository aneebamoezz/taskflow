import express from "express";
import protect from "../middleware/auth.js";
import authorizeRoles from "../middleware/role.js";
import { addComment, createTask, deleteComment, deleteTask, editComment, getAllTask, getTaskById, updateTask } from "../controllers/task.controller.js";

const router = express.Router();

router.get("/", protect, getAllTask);
router.get("/:id", protect, getTaskById)
router.post("/", protect, createTask);
router.put("/:id", protect, updateTask);
router.delete("/:id", protect, authorizeRoles("owner", "admin"), deleteTask);
router.post("/:id/comments", protect, addComment);
router.delete("/:id/comments/:commentId", protect, deleteComment);
router.patch("/:id/comments/:commentId", protect, editComment);


export default router;