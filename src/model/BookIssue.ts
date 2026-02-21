import mongoose, { Schema, Document } from "mongoose";

export interface BookIssue extends Document {
    libraryId: mongoose.Types.ObjectId;
    studentId: mongoose.Types.ObjectId;
    bookId: mongoose.Types.ObjectId;
    issueDate: Date;
    duedate: Date;
    returnDate?: Date;
    status: "issued" | "returned";
}


const BookIssueSchema: Schema<BookIssue> = new Schema({
    libraryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Library",
        required: true
    },
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },
    bookId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Books",
        required: true
    },
    issueDate: {
        type: Date,
        default: Date.now
    },
    duedate: {
        type: Date,
        required: true
    },
    returnDate: {
        type: Date,
    },
    status: {
        type: String,
        enum: ["issued", "returned"],
        default: "issued"
    }
}, { timestamps: true });

const BookIssueModel = (mongoose.models.BookIssue as mongoose.Model<BookIssue>) ||
    mongoose.model<BookIssue>("BookIssue", BookIssueSchema);

export default BookIssueModel;
