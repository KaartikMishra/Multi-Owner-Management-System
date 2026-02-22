import mongoose, { Schema, Document } from "mongoose";

export interface Institute extends Document {
    ownerId: mongoose.Types.ObjectId;
    name: string;
    address: string;
    phone: string;
    subjectsOffered: string[];
}

const InstituteSchema: Schema<Institute> = new Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        name: {
            type: String,
            required: [true, "Institute name is required"],
        },
        address: {
            type: String,
            required: [true, "Institute address is required"],
        },
        phone: {
            type: String,
            required: [true, "Institute phone is required"],
        },
        subjectsOffered: {
            type: [String],
            default: [],
        },
    },
    { timestamps: true }
);

const InstituteModel =
    (mongoose.models.Institute as mongoose.Model<Institute>) ||
    mongoose.model<Institute>("Institute", InstituteSchema);

export default InstituteModel;
