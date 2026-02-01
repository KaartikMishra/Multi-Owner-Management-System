import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { success } from "zod";

export async function POST(request : Request){
   await dbConnect()
   try{
    const {username,code} = await request.json()

    const decodedUsername = decodeURIComponent(username)
    const user = await UserModel.findOne({username : decodedUsername})

    if(!user){
        return Response.json({
            success : false,
            message : "User not found"
        },{status : 500})
    }
    const isCodevalid = user.verifyCode === code
    const isCodeNotExpired = new Date(user.verifyCodeExpiry) > new Date()

    if(isCodevalid && isCodeNotExpired){
        user.isVerified = true,
        await user.save()
        return Response.json({
            success : true,
            message : "Account verified successfully"
        },{status : 200})
    }else if (!isCodeNotExpired){
        return Response.json({
            success : false,
            message : "Verification code has expired , please signup again to get a new code",
        },{status : 400})
    }else{
        return Response.json({
            success : false,
            message : "Code is inncorrect"
        },{status : 400})
    }

   }
   catch(error){
    console.error("Error Verifying User",error)
    return Response.json({
        success : false,
        message : "Error Verifying User"
    },{status : 500})

   }
}