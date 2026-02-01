import {z} from 'zod';

export const AcceptingMessageSchema = z.object({
       acceptMassage : z.boolean()
})