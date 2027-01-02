
import express from "express";

import {
    registerBranch,
    registerMainAdmin,
    login,
    getMe
} from "../controllers/authController.js";

import requireAuth from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register-branch", registerBranch);

router.post("/register-main-admin", registerMainAdmin);

router.post("/login", login);

// Protected API
router.get("/me", requireAuth, getMe);

export default router;
