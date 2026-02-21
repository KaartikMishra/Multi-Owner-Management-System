import { title } from "process"
import {z} from "zod"

export const booksSchema = z.object({

    title : z
    .string()
    .max(20,"no more than 20 char")
    .optional(),

    author : z
    .string()
    .min(2,"use alteast 2 char")
    .max(20,"no more than 20 char"),

    totalQuantity : z
    .number()
    .optional(),

    availableQuantity : z
    .string()
    .optional()
})

export const bookIssueSchema = z.object({
    issueDate : z
    .date()
})