import mongoose,{Schema,Document} from "mongoose";

export interface Library extends Document{
    ownerId : mongoose.Types.ObjectId;
    name : string;
    address : string;
    phone : string;    
}

const LibrarySchema : Schema<Library> = new Schema({
    ownerId : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    name : {
        type : String,
        required : [true,"Library name is required"],
    },
    address : {
        type : String,
        required : [true,"Address is required"]
    },
    phone : {
        type : String,
        required : [true,"Phone is required"],
        match : [/^(?:\+91[- ]?)?[6-9]\d{9}$/,"please use valid phone number"]
    }
},{ timestamps: true })

const LibraryModel = (mongoose.models.Libary as mongoose.Model<Library>) ||
mongoose.model<Library>("Library",LibrarySchema);

export default LibraryModel;