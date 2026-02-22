import mongoose, { Schema, Document } from "mongoose";

export interface InstituteStudent extends Document {
    instituteId: mongoose.Types.ObjectId;
    name: string;
    phone: string;
    course: string;
    batchId?: mongoose.Types.ObjectId;
}

const InstituteStudentSchema: Schema<InstituteStudent> = new Schema(
    {
        instituteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Institute",
            required: true,
        },
        name: {
            type: String,
            required: [true, "Student name is required"],
        },
        phone: {
            type: String,
            required: [true, "Student phone is required"],
        },
        course: {
            type: String,
            required: [true, "Course name is required"],
        },
        batchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "InstituteBatch",
        },
    },
    { timestamps: true }
);

const InstituteStudentModel =
    (mongoose.models.InstituteStudent as mongoose.Model<InstituteStudent>) ||
    mongoose.model<InstituteStudent>("InstituteStudent", InstituteStudentSchema);

export default InstituteStudentModel;
