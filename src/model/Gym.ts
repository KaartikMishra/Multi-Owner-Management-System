import mongoose, {Schema, Document} from "mongoose";

export interface Gym extends Document {
  ownerId: mongoose.Types.ObjectId;
  gymname: string;
  address: string;
  phone: string;
}

const GymSchema: Schema<Gym> = new Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    gymname: {
      type: String,
      required: [true, "Gym name is required"],
      unique: true,
      trim: true,
    },

    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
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
  },
  { timestamps: true }
);
const GymModel = (mongoose.models.Gym as mongoose.Model<Gym>) ||
mongoose.model<Gym>("Gym",GymSchema)
export default GymModel;
