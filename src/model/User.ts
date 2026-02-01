import mongoose, { Schema, Document } from "mongoose";


export interface User extends Document {
    username: String;
    email: String;
    password: String;
    verifyCode: String;
    verifyCodeExpiry: Date;
    isVerified: Boolean,
    isAcceptingMessage: Boolean;

}

const UserSchema: Schema<User> = new Schema({

    username: {
        type: String,
        required: [true, "Username is required"],
        trim: true,
        unique: true
    },
    email: {
        type: String,
        required: [true, "Email is requried"],
        unique: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Please use a valid email"],
    },
    password: {
        type: String,
        required: [true, "Password is required"],
    },
    verifyCode: {
        type: String,
        required: [true, "verifyCode is reuqired"]

    },
    verifyCodeExpiry: {
        type: Date,
        requried: [true, "verifyCodeExpiry is required"],
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    isAcceptingMessage: {
        type: Boolean,
        default: true
    }

})

const UserModel = (mongoose.models.User as mongoose.Model<User>) ||
    mongoose.model<User>("User", UserSchema)

export default UserModel;