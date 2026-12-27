import "dotenv/config";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import bcrypt from "bcrypt";


const TemporaryPassword = process.env.TEMPORARY_PASSWORD || "Admin@123"; // Use a default password if not set in .env

async function registerAdmin() {
    try{
        const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

        if(!ADMIN_EMAIL) {
            console.error("ADMIN_EMAIL is not set in the environment variables.");
            process.exit(1);
        }

        await connectDB(); // Connect to MongoDB before registering the admin

        const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
        if (existingAdmin) {
            console.log("Admin user already exists", existingAdmin.role);
            process.exit(0); // Exit if admin already exists
        }

        const hashedPassword = await bcrypt.hash(TemporaryPassword, 10);
        const newAdmin = new User({
            email: ADMIN_EMAIL,
            password: hashedPassword,
            role: "ADMIN"
        });

        await newAdmin.save();
        console.log("Admin user registered successfully.");
        console.log("\nemail:", newAdmin.email);
        console.log("Temporary Password:", TemporaryPassword);
        process.exit(0); // Exit after successful registration
    } catch (error) {
        console.error("Error registering admin, seed failed:", error);
    }
}

registerAdmin();