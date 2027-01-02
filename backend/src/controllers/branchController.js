
import mongoose from "mongoose";
import Branch from "../models/Branch.js";

// Create Branch
export const createBranch = async (req, res) => {
    try {
        const {
            name,
            address,
            gstin,
            prefix,
            tax,
            cats
        } = req.body;

        if (!name) {
            return res.status(400).json({
                error: "Branch name is required"
            });
        }

        const branch = await Branch.create({
            name,
            address,
            gstin,
            prefix,
            tax,
            cats
        });

        res.status(201).json({
            message: "Branch created successfully",
            branch
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};


// Get All Branches
export const getAllBranches = async (req, res) => {
    try {
        const branches = await Branch.find();

        res.status(200).json({
            message: "Branches fetched successfully",
            total: branches.length,
            branches
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};


// Get Single Branch
export const getBranchById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                error: "Invalid Branch ID"
            });
        }

        const branch = await Branch.findById(id);

        if (!branch) {
            return res.status(404).json({
                error: "Branch not found"
            });
        }

        // Check Branch Ownership
        if (!checkBranchAccess(req.user, branch)) {
            return res.status(403).json({
                error: "You cannot access this branch"
            });
        }

        res.status(200).json({
            message: "Branch fetched successfully",
            branch
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};


// Update Branch
// Update Branch
export const updateBranch = async (req, res) => {
    try {
        const { id } = req.params;

        // Check Branch ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                error: "Invalid Branch ID"
            });
        }

        // Find Branch
        const branch = await Branch.findById(id);

        if (!branch) {
            return res.status(404).json({
                error: "Branch not found"
            });
        }

        // Check Branch Ownership
        if (!checkBranchAccess(req.user, branch)) {
            return res.status(403).json({
                error: "You cannot update this branch"
            });
        }

        // Update Branch
        const updatedBranch = await Branch.findByIdAndUpdate(
            id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Branch updated successfully",
            branch: updatedBranch
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};


// Delete Branch
// Delete Branch
export const deleteBranch = async (req, res) => {
    try {
        const { id } = req.params;

        // Check Branch ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                error: "Invalid Branch ID"
            });
        }

        // Find Branch
        const branch = await Branch.findById(id);

        if (!branch) {
            return res.status(404).json({
                error: "Branch not found"
            });
        }

        // Check Branch Ownership
        if (!checkBranchAccess(req.user, branch)) {
            return res.status(403).json({
                error: "You cannot delete this branch"
            });
        }

        // Delete Branch
        await Branch.findByIdAndDelete(id);

        res.status(200).json({
            message: "Branch deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};
// Check Branch Permission
const checkBranchAccess = (user, branch) => {

    // MainAdmin can access all branches
    if (user.role === "MainAdmin") {
        return true;
    }

    // Admin can access only own branch
    if (
        user.role === "Admin" &&
        user.branchId?.toString() === branch._id.toString()
    ) {
        return true;
    }

    return false;
};
