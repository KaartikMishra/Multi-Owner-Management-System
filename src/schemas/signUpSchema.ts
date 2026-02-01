import {z} from 'zod';

export const usernameValidation = z
.string()
.min(2,"use alteast 2 char")
.max(20,"no more than 20 char")
.regex(/^[a-zA-Z0-9_]{3,16}$/,"username must not contain special char")

export const signUpSchema = z.object({
    username : usernameValidation,
    email : z.string().email({message : "Invlaid email"}),
    password : z.string().min(6,{message :"use atleast 6 char"})
})