import {z} from "zod"

export const equipmentSchema = z.object({
    name : z
    .string()
    .min(2,"Equipment name is required"),

    quantity : z
    .number()
    .min(1,"Quantity must be at least 1"),

    condition : z
    .enum(["new", "good", "average", "poor"]),

    imageUrl : z
    .string()
    .url()
    .optional()
});