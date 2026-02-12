import mongoose,{Schema,Document} from "mongoose";

export interface Member extends Document{
    gymId : mongoose.Types.ObjectId,
    name : String,
    phone : String,
    plan : String,
    expiryDate : Date,
}

const MemberSchema : Schema<Member> = new Schema({
    gymId :{
        type : mongoose.Schema.Types.ObjectId,
        ref : "Gym",
        required : true
    },
    name : {
        type : String,
        required : [true,"name is required"],
        trim : true,
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      unique: true,
      match: [
        /^(?:\+91[- ]?)?[6-9]\d{9}$/,
        "Please use a valid Indian phone number",
      ],
    },
    plan : {
        type : String,
        enum : ["Monthly","Yearly"]
    },
    expiryDate : {
        type : Date,
        required : [true,"expiryDate is required"]
    }
},{timestamps : true})

const MemberModel = (mongoose.models.Member as mongoose.Model<Member>) ||
mongoose.model<Member>("Member",MemberSchema)

export default MemberModel