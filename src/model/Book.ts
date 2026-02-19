import mongoose,{Schema,Document} from "mongoose";
import { string } from "zod";

export interface Book extends Document{
    libraryId : mongoose.Types.ObjectId;
    titile : string;
    author : string;
    totalQuantity : number;
    availableQuantity : string;
}

const BookSchema : Schema<Book> = new Schema({
     libraryId : {
        type : mongoose.Types.ObjectId,
        ref : "Libary",
        required : true
     },
     titile : {
        type : String,
        required : [true,"Titile is required"]
     },
     author : {
        type : String,
        required : [true,"Author is required"]
     },
     totalQuantity : {
        type : Number,
        required : true
     },
     availableQuantity : {
        type  : String
     }
}, {timestamps: true })

const BookModel = (mongoose.models.Book as mongoose.Model<Book>)||
mongoose.model<Book>("Book",BookSchema);

export default BookModel;