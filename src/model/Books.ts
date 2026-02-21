import mongoose, { Schema, Document } from "mongoose";
import { string } from "zod";

export interface Books extends Document {
   libraryId: mongoose.Types.ObjectId;
   titile: string;
   author: string;
   totalQuantity: number;
   availableQuantity: number;
}

const BookSchema: Schema<Books> = new Schema({
   libraryId: {
      type: mongoose.Types.ObjectId,
      ref: "Library",
      required: true
   },
   titile: {
      type: String,
      required: [true, "Titile is required"]
   },
   author: {
      type: String,
      required: [true, "Author is required"]
   },
   totalQuantity: {
      type: Number,
      required: true
   },
   availableQuantity: {
      type: Number
   }
}, { timestamps: true })

const BookModel = (mongoose.models.Books as mongoose.Model<Books>) ||
   mongoose.model<Books>("Books", BookSchema);

export default BookModel;