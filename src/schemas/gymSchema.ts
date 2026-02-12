import {z} from 'zod';

export const gymSchema = z.object({
    name : z.string().min(3),
    address : z.string(),
    phone : z.string().length(10,{message:"use only 10 digits"})
});
