
import express from "express";

import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} from "../controllers/userController.js";

import requireAuth from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Authentication required
router.use(requireAuth);

// Get All Users
router.get("/", allowRoles("MainAdmin"), getAllUsers);

// Get User By ID
router.get("/:id", allowRoles("MainAdmin", "Admin"), getUserById);

// Create User
router.post("/", allowRoles("MainAdmin", "Admin"), createUser);

// Update User
router.put("/:id", allowRoles("MainAdmin", "Admin"), updateUser);

// Delete User
router.delete("/:id", allowRoles("MainAdmin", "Admin"), deleteUser);

export default router;
