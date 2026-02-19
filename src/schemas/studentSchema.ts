import {z} from "zod"

export const studentSchema = z.object({
  
    name : z
    .string()
    .min(2,"use atleast 2 char")
    .max(20,"no more than 20 char"),

    address : z
    .string()
    .max(20,"no more than 20 char")
    .optional(),

    phone : z
    .string()
    .regex(/^[0-9]{10}$/, "Phone must be 10 digits")

})