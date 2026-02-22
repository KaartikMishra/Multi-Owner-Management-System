import mongoose, { Schema, Document } from "mongoose";

export interface InstituteFee extends Document {
    instituteId: mongoose.Types.ObjectId;
    studentId: mongoose.Types.ObjectId;
    totalFee: number;
    paidAmount: number;
    status: "paid" | "partial" | "pending";
}

const InstituteFeeSchema: Schema<InstituteFee> = new Schema(
    {
        instituteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Institute",
            required: true,
        },
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "InstituteStudent",
            required: true,
        },
        totalFee: {
            type: Number,
            required: [true, "Total fee is required"],
        },
        paidAmount: {
            type: Number,
            default: 0,
        },
        status: {
            type: String,
            enum: ["paid", "partial", "pending"],
            default: "pending",
        },
    },
    { timestamps: true }
);

const InstituteFeeModel =
    (mongoose.models.InstituteFee as mongoose.Model<InstituteFee>) ||
    mongoose.model<InstituteFee>("InstituteFee", InstituteFeeSchema);

export default InstituteFeeModel;
