import{z} from 'zod'

export const gymMemberSchema = z.object({
    name : z.string().min(3),
    phone : z.string().length(10,{message : "use only 10 digits"}),
    plan : z.enum(["Monthly" , "Yearly"]),
    expiryDate : z.date()
})