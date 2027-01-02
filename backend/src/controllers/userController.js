
import User from "../models/User.js";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Get All Users
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-passwordHash");

        res.status(200).json({
            message: "Users fetched successfully",
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching users",
            error: error.message
        });
    }
};
// Get User By ID
export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const user = await User.findById(id)
            .select("-passwordHash");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User fetched successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching user",
            error: error.message
        });
    }
};
// Create User
export const createUser = async (req, res) => {
    try {
        const { name, email, password, role, branchId } = req.body;

        // Check required fields
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check valid role
        if (!["Admin", "Staff"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        // Admin can create only Staff
        if (req.user.role === "Admin" && role !== "Staff") {
            return res.status(403).json({
                message: "Admin can create only Staff"
            });
        }

        // Check email already exists
        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        // Create password hash
        const passwordHash = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = await User.create({
            name,
            email,
            passwordHash,
            role,
            branchId: req.user.role === "Admin"
                ? req.user.branchId
                : branchId
        });

        res.status(201).json({
            message: "User created successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                branchId: newUser.branchId
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating user",
            error: error.message
        });
    }
};
//update user
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role, active } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Admin can update only own branch Staff
        if (req.user.role === "Admin") {
            if (
                user.role !== "Staff" ||
                user.branchId?.toString() !==
                req.user.branchId?.toString()
            ) {
                return res.status(403).json({
                    message: "You cannot update this user"
                });
            }
        }

        if (email) {
            const existingUser = await User.findOne({
                email: email.toLowerCase(),
                _id: { $ne: id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }

            user.email = email;
        }

        if (name !== undefined) user.name = name;

        if (role !== undefined) {
            if (!["Admin", "Staff"].includes(role)) {
                return res.status(400).json({
                    message: "Invalid role"
                });
            }

            if (req.user.role === "Admin" && role !== "Staff") {
                return res.status(403).json({
                    message: "Admin can assign only Staff role"
                });
            }

            user.role = role;
        }

        if (active !== undefined) user.active = active;

        await user.save();

        res.status(200).json({
            message: "User updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                active: user.active,
                branchId: user.branchId
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating user",
            error: error.message
        });
    }
};
//delete user

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Admin can delete only own branch Staff
        if (req.user.role === "Admin") {
            if (
                user.role !== "Staff" ||
                user.branchId?.toString() !==
                req.user.branchId?.toString()
            ) {
                return res.status(403).json({
                    message: "You cannot delete this user"
                });
            }
        }

        // Prevent deleting MainAdmin
        if (user.role === "MainAdmin") {
            return res.status(403).json({
                message: "MainAdmin cannot be deleted here"
            });
        }

        await User.findByIdAndDelete(id);

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting user",
            error: error.message
        });
    }
};
