import mongoose, { Schema, Document } from "mongoose";

export interface InstituteTeacher extends Document {
    instituteId: mongoose.Types.ObjectId;
    name: string;
    phone: string;
    subjects: string[];
    salary?: number;
}

const InstituteTeacherSchema: Schema<InstituteTeacher> = new Schema(
    {
        instituteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Institute",
            required: true,
        },
        name: {
            type: String,
            required: [true, "Teacher name is required"],
        },
        phone: {
            type: String,
            required: [true, "Teacher phone is required"],
        },
        subjects: {
            type: [String],
            required: [true, "At least one subject is required"],
        },
        salary: {
            type: Number,
        },
    },
    { timestamps: true }
);

const InstituteTeacherModel =
    (mongoose.models.InstituteTeacher as mongoose.Model<InstituteTeacher>) ||
    mongoose.model<InstituteTeacher>("InstituteTeacher", InstituteTeacherSchema);

export default InstituteTeacherModel;
