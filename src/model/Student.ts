import mongoose,{Schema,Document} from "mongoose";
import { string } from "zod";

export interface Student extends Document{
    libraryId : mongoose.Types.ObjectId;
    name : string;
    address : string;
    phone : string
}

const StudentSchema : Schema<Student> = new Schema({
    libraryId :{
        type : Schema.Types.ObjectId,
        ref : "Library",
        required : true
    },
    name : {
        type : String,
        required : [true,"Student name is required"]
    },
    address : {
        type : String,
        required : [true,"Student address is required"]
    },
    phone :{
        type : String,
        required : [true,"Student phone is required"],
        match : [/^(?:\+91[- ]?)?[6-9]\d{9}$/,"please use valid phone number"]
    }
},{timestamps : true})

const StudentModel = (mongoose.models.Student as mongoose.Model<Student>) ||
mongoose.model<Student>("Student",StudentSchema);

export default StudentModel;