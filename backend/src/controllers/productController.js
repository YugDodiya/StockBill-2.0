import Product from "../models/Product.js";
import mongoose from "mongoose";
import Branch from "../models/Branch.js";

// Check Product Branch Access
const checkProductAccess = (user, product) => {
    if (user.role === "MainAdmin") {
        return true;
    }

    if (
        user.branchId?.toString() ===
        product.branchId?.toString()
    ) {
        return true;
    }

    return false;
};
// Create Product
export const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            price,
            stock,
            unit,
            branchId
        } = req.body;

        if (!name || price === undefined || price === null) {
            return res.status(400).json({
                message: "Name and price are required"
            });
        }

        if (Number(price) < 0 || !Number.isFinite(Number(price))) {
            return res.status(400).json({
                message: "Invalid product price"
            });
        }
        const selectedBranchId =
    req.user.role === "Admin"
        ? req.user.branchId
        : branchId;

if (!selectedBranchId) {
    return res.status(400).json({
        message: "Branch ID is required"
    });
}

if (!mongoose.Types.ObjectId.isValid(selectedBranchId)) {
    return res.status(400).json({
        message: "Invalid Branch ID"
    });
}
const branch = await Branch.findById(selectedBranchId);

if (!branch) {
    return res.status(404).json({
        message: "Branch not found"
    });
}

        const product = await Product.create({
            name,
            description,
            category,
            price: Number(price),
            stock: stock ?? 0,
            unit,
branchId: selectedBranchId
        });

        res.status(201).json({
            message: "Product created successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating product",
            error: error.message
        });
    }
};
// Get All Products
export const getAllProducts = async (req, res) => {
    try {
        let products;

        if (req.user.role === "MainAdmin") {
            products = await Product.find();
        } else {
            products = await Product.find({
                branchId: req.user.branchId
            });
        }

        res.status(200).json({
            message: "Products fetched successfully",
            products
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching products",
            error: error.message
        });
    }
};
// Get Product By ID
export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (!checkProductAccess(req.user, product)) {
            return res.status(403).json({
                message: "You cannot access this product"
            });
        }

        res.status(200).json({
            message: "Product fetched successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching product",
            error: error.message
        });
    }
};
// Update Product
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (!checkProductAccess(req.user, product)) {
            return res.status(403).json({
                message: "You cannot update this product"
            });
        }

        const {
            name,
            description,
            category,
            price,
            stock,
            unit,
            active
        } = req.body;

        if (price !== undefined) {
            if (!Number.isFinite(Number(price)) || Number(price) < 0) {
                return res.status(400).json({
                    message: "Invalid product price"
                });
            }
            product.price = Number(price);
        }

        if (name !== undefined) product.name = name;
        if (description !== undefined) product.description = description;
        if (category !== undefined) product.category = category;
        if (stock !== undefined) product.stock = stock;
        if (unit !== undefined) product.unit = unit;
        if (active !== undefined) product.active = active;

        await product.save();

        res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating product",
            error: error.message
        });
    }
};
// Delete Product
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (!checkProductAccess(req.user, product)) {
            return res.status(403).json({
                message: "You cannot delete this product"
            });
        }

        await Product.findByIdAndDelete(id);

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting product",
            error: error.message
        });
    }
};