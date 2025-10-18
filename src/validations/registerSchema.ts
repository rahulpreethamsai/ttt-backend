import { z } from 'zod';

const registerSchema = z.object({
    name: z.string().min(2, "Name Must Be 2 Characters"),
    email: z.email("Invalid Email Format"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["admin", "user"]).optional(),
    adminKey: z.string().optional()
});

export default registerSchema;