import mongoose, { Schema, Document } from "mongoose";

export interface InstituteAttendance extends Document {
    instituteId: mongoose.Types.ObjectId;
    studentId: mongoose.Types.ObjectId;
    date: Date;
    status: "present" | "absent" | "late";
}

const InstituteAttendanceSchema: Schema<InstituteAttendance> = new Schema(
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
        date: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ["present", "absent", "late"],
            required: [true, "Attendance status is required"],
        },
    },
    { timestamps: true }
);

const InstituteAttendanceModel =
    (mongoose.models.InstituteAttendance as mongoose.Model<InstituteAttendance>) ||
    mongoose.model<InstituteAttendance>(
        "InstituteAttendance",
        InstituteAttendanceSchema
    );

export default InstituteAttendanceModel;
