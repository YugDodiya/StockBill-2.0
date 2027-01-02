
import mongoose from "mongoose";

const branchSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            type: String,
            default: ""
        },

        gstin: {
            type: String,
            default: ""
        },

        prefix: {
            type: String,
            default: "INV/2627/"
        },

        tax: {
            type: Number,
            default: 18
        },

        cats: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

const Branch = mongoose.model("Branch", branchSchema);

export default Branch;
