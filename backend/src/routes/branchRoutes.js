import express from "express";

import {
    createBranch,
    getAllBranches,
    getBranchById,
    updateBranch,
    deleteBranch
} from "../controllers/branchController.js";

import requireAuth from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Login check
router.use(requireAuth);

// Create Branch
router.post("/", createBranch);

// Get All Branches
router.get("/", getAllBranches);

// Get Single Branch
router.get("/:id", getBranchById);

// Update Branch
router.put("/:id", updateBranch);

// Delete Branch
router.delete("/:id", deleteBranch);

export default router;