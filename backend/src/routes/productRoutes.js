import express from "express";

import {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

import requireAuth from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(requireAuth);

router.post("/", allowRoles("MainAdmin", "Admin"), createProduct);

router.get("/", allowRoles("MainAdmin", "Admin", "Staff"), getAllProducts);

router.get("/:id", allowRoles("MainAdmin", "Admin", "Staff"), getProductById);

router.put("/:id", allowRoles("MainAdmin", "Admin"), updateProduct);

router.delete("/:id", allowRoles("MainAdmin", "Admin"), deleteProduct);

export default router;