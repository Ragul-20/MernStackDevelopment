import z from "zod";

export const registerschema = z.object({
    name: z.string().trim().min(3, "Name must contain at least 3 characters").max(100),
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(8, "Password should be minimum of 8 characters"),
    age: z.coerce
        .number()
        .min(18, "Age should be minimum of 18")
        .max(120, "Age must be 120 or less")
});
