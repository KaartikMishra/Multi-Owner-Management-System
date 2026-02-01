import { resend } from "@/lib/resend";
import VerificationEmail from "../../../emails/VerificationEmail"
import { ApiResponse } from "@/types/ApiResponse";

export async function sendVerificationEmail(
        email : string,
        username : string,
        verifycode : string,
) : Promise<ApiResponse>{
    try{
        await resend.emails.send({
  from: "Resend <onboarding@resend.dev>",
  to:"kaartikmishra074@gmail.com",
  subject: 'Verification code (by kaartik)',
  react: VerificationEmail({username ,otp : verifycode}),
});
       return{success : true, message : "Verification Email send Successfully"}

    }
    catch(emailError){
        console.log("Error sending verification email",emailError)
        return{success : false, message : "Failed to send verification email"}

    }
}