import express from "express";
import { changePassword, createUser, deleteAccount, deleteUser, getMe, getUsers, loginUser, registerUser, removeAvatar, updateAvatar, updateNotifications, updateProfile, updateUserRole } from "../controllers/auth.controller.js";
import protect from "../middleware/auth.js";
import authorizeRoles from "../middleware/role.js";
import upload from "../config/multer.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.get("/users", protect, getUsers);
router.post("/users", protect, authorizeRoles("owner", "admin"), createUser);
router.put("/users/:id/role", protect, authorizeRoles("owner"), updateUserRole);
router.delete("/users/:id", protect, authorizeRoles("owner", "admin"), deleteUser);
router.put("/avatar", protect, upload.single("avatar"), updateAvatar);
router.delete("/avatar", protect, upload.single("avatar"), removeAvatar);
router.put("/change-password", protect, changePassword);
router.put("/change-profile", protect, updateProfile);
router.put("/notifications", protect, updateNotifications);
router.delete("/delete-account", protect, deleteAccount);

export default router;