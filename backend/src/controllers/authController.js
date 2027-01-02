
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import Branch from "../models/Branch.js";

// Generate JWT Token
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            branchId: user.branchId
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
};


// Register Branch
export const registerBranch = async (req, res) => {
    try {
        const {
            shopName,
            address,
            name,
            email,
            password,
            loadSampleProducts
        } = req.body;

        if (!shopName || !name || !email || !password) {
            return res.status(400).json({
                error: "All required fields must be filled"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                error: "Email already registered"
            });
        }

        const branch = await Branch.create({
            name: shopName,
            address: address || ""
        });

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            branchId: branch._id,
            name,
            email: email.toLowerCase(),
            passwordHash,
            role: "Admin"
        });

        res.status(201).json({
            message: "Branch registered successfully",
            token: generateToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                branchId: user.branchId
            },
            shop: branch
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
}
;


// Register Main Admin
export const registerMainAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                error: "All fields are required"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                error: "Email already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            branchId: null,
            name,
            email: email.toLowerCase(),
            passwordHash,
            role: "MainAdmin"
        });

        res.status(201).json({
            message: "Main Admin registered successfully",
            token: generateToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                branchId: user.branchId
            }
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};


// Login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        if (!user.active) {
            return res.status(403).json({
                error: "Your account is inactive"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const shop = user.branchId
            ? await Branch.findById(user.branchId)
            : null;

        res.status(200).json({
            message: "Login successful",
            token: generateToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                branchId: user.branchId
            },
            shop
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};

export const getMe = async (req, res) => {
    try {
        const user = req.user;

        const shop = user.branchId
            ? await Branch.findById(user.branchId)
            : null;

        res.status(200).json({
            message: "User details fetched successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                branchId: user.branchId
            },
            shop
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};
