import mongoose,{Schema,Document} from "mongoose";
import { number, string } from "zod";

export interface Equipment extends Document{
    gymId : mongoose.Types.ObjectId
    name  : string;
    quantity : number;
    condition : "New" | "Good" | "Average" | "Poor";
    imageUrl?: string;
    isActive : boolean;
}

const EquipmentSchema : Schema<Equipment> = new Schema(
    {
    gymId : {
        type : Schema.Types.ObjectId,
        ref : "Gym",
        required : true,
        index : true
    },
    name : {
        type : String,
        required : true,
        trim : true
    },
    quantity : {
        type : Number,
        required : true,
        min : 1,
        default : 1
    },
    condition : {
        type : String,
        enum : ["New","Good","Average","Poor"],
        default : "Good"
    },
    imageUrl : {
        type : String
    },
    isActive : {
        type : Boolean,
        default : true,
    },
    } ,{timestamps : true}           
)

const EquipmentModel = mongoose.models.Equipment ||
mongoose.model<Equipment>("Equipment",EquipmentSchema);

export default EquipmentModel