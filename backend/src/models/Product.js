import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        branchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Branch",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        category: {
            type: String,
            default: ""
        },

        price: {
            type: Number,
            required: true
        },

        stock: {
            type: Number,
            default: 0
        },

        unit: {
            type: String,
            default: "Piece"
        },

        active: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;