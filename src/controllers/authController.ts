import type { Response, Request } from "express"
import bcrypt from 'bcrypt';
import Auth from "../models/authModel.ts";
import dotenv from 'dotenv';
import jwt from "jsonwebtoken";
import registerSchema from "../validations/registerSchema.ts";
import loginSchema from "../validations/loginSchema.ts";

dotenv.config();

export const register = async (req: Request, res: Response) => {

    try {
        const parsedData = registerSchema.safeParse(req.body);
        if (!parsedData.success) {
            return res.status(400).json({ message: parsedData.error.flatten().fieldErrors, success: false });
        };

        const { name, email, password, role, adminKey } = parsedData.data;

        const existingEmail = await Auth.findOne({ email });

        if (existingEmail) {
            return res.status(400).json({ message: "User Already Registered", success: false });
        };

        let finalRole = "user";
        if (role === "admin") {
            if (adminKey === process.env.ADMIN_KEY) {
                finalRole = "admin";
            } else {
                return res.status(400).json({ message: "Invalid Admin Key", success: false });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUserDetails = await Auth.create({
            name,
            email,
            password: hashedPassword,
            role: finalRole
        });

        return res.status(201).json({ message: "User Registered Successfully!", user: newUserDetails, success: true })
    } catch (error) {
        console.error("Server Error", error);
        res.status(500).json({
            message: "Internal Server Error",
            success: false
        });
    }
}
export const login = async (req: Request, res: Response) => {
    try {
        const parsedData = loginSchema.safeParse(req.body);
        if (!parsedData.success) {
            return res.status(400).json({ message: parsedData.error.flatten().fieldErrors, success: false });
        }
        const { email, password } = parsedData.data;

        const user = await Auth.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User Not Registered", success: false });
        };

        const passwordCheck = await bcrypt.compare(password, user.password);
        if (!passwordCheck) {
            return res.status(400).json({ message: "Incorrect password", success: false });
        };

        const token = jwt.sign(
            { id: user._id, user: user.role },
            process.env.SECRET_KEY as string,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
            success: true,
        });
    } catch (error) {
        console.error("Server Error", error);
        res.status(500).json({
            message: "Internal Server Error",
            success: false
        });
    }
}