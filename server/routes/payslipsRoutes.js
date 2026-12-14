import { Router } from "express";
import { protect, admin } from "../middleware/auth.js";
import { createPayslip, getAllPayslips, getPayslipById } from "../controllers/payslipController.js";



const payslipsRouter = Router();

payslipsRouter.get("/", protect, getAllPayslips);
payslipsRouter.get("/:id", protect, getPayslipById);
payslipsRouter.post("/", protect, admin, createPayslip);


export default payslipsRouter;