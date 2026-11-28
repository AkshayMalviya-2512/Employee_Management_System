import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


//login for employee and admin
//POST  /api/auth/login
export const login = async (req, res) => {
    try{
        const {email, password, role_type} = req.body;

        if(!email || !password){
            return res.status(400).json({success: false, message: "Missing required fields"});
        }

        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({success: false, message: "Invalid email or password"});
        }

        if(role_type === "ADMIN" && user.role !== "ADMIN"){
            return res.status(403).json({success: false, message: "Access denied, you are not authorized to access this resource"});
        }

        if(role_type === "EMPLOYEE" && user.role !== "EMPLOYEE"){
            return res.status(403).json({success: false, message: "Access denied, you are not authorized to access this resource"});
        }

        // Check if the provided password matches the user's password
        const isValid = await bcrypt.compare(password, user.password);
        if(!isValid){
            return res.status(401).json({success: false, message: "Invalid email or password"});
        }

        const payload = {
            userId: user._id.toString(),
            role: user.role,
            email: user.email
        }

        // Generate a token for the user
        const token = jwt.sign(payload, process.env.JWT_SECRET, {expiresIn: "2h"});

        return res.status(200).json({success: true, message: "Login successful", token, user: payload});
    } catch(error){
        console.error("Error occurred while logging in:", error);
        return res.status(500).json({success: false, message: "Login failed, please try again later"});
    }
}


//Get session for employee and admin
//GET  /api/auth/session
export const session = (req, res) => {
    const session = req.session;
    return res.status(200).json({success: true, user: session});
}


//cahnge password for admin and employee
//POST  /api/auth/change-password
export const changePassword = async (req, res) => {
    try{
        const {currentPassword, newPassword} = req.body;
        if(!currentPassword || !newPassword){
            return res.status(400).json({success: false, message: "Missing required fields"});
        }

        const user = await User.findById(session.userId)
        if(!user){
            return res.status(404).json({success: false, message: "User not found"});
        }

        const isValid = await bcrypt.compare(currentPassword, user.password);
        if(!isValid){
            return res.status(401).json({success: false, message: "Invalid current password"});
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update the user's password
        await User.findByIdAndUpdate(session.userId, { password: hashedPassword });

        return res.status(200).json({success: true, message: "Password changed successfully"});
    } catch(error){
        console.error("Error occurred while changing password:", error);
        return res.status(500).json({success: false, message: "Failed to change password, please try again later"});
    }
}