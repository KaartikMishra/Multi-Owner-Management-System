import mongoose, { Schema, Document } from "mongoose";

export interface InstituteBatch extends Document {
    instituteId: mongoose.Types.ObjectId;
    name: string;
    subject: string;
    timing: string;
    teacherId?: mongoose.Types.ObjectId;
}

const InstituteBatchSchema: Schema<InstituteBatch> = new Schema(
    {
        instituteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Institute",
            required: true,
        },
        name: {
            type: String,
            required: [true, "Batch name is required"],
        },
        subject: {
            type: String,
            required: [true, "Subject is required"],
        },
        timing: {
            type: String,
            required: [true, "Timing is required"],
        },
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "InstituteTeacher",
        },
    },
    { timestamps: true }
);

const InstituteBatchModel =
    (mongoose.models.InstituteBatch as mongoose.Model<InstituteBatch>) ||
    mongoose.model<InstituteBatch>("InstituteBatch", InstituteBatchSchema);

export default InstituteBatchModel;
