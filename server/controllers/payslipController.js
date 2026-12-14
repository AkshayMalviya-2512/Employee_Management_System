import Payslip from "../models/Payslip.js";
import Employee from "../models/Employee.js";

//Create Payslip
//POST  /api/payslip
export const createPayslip = async (req, res) => {
    try {
        const { employeeId, month, year, basicSalary, allowances, deductions, overtimePay } = req.body;
        if (!employeeId || !month || !year || !basicSalary || !allowances || !deductions || !overtimePay) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }
        const employee = await Employee.findById(employeeId);
        if (!employee) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }
        const netSalary = Number(basicSalary) + Number(allowances || 0) + Number(overtimePay || 0) - Number(deductions || 0);
        const payslip = await Payslip.create({
            employeeId,
            month: Number(month),
            year: Number(year),
            basicSalary: Number(basicSalary),
            allowances: Number(allowances || 0),
            deductions: Number(deductions || 0),
            overtimePay: Number(overtimePay || 0),
            netSalary,
        });
        res.status(201).json({ success: true, data: payslip, message: 'Payslip created successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: `Failed to create payslip: ${error.message}` });
    }
};



//Get All Payslips
//GET  /api/payslip
export const getAllPayslips = async (req, res) => {
    try {
        const session = req.session; // Get the session from the request
        const isAdmin = session.role === 'admin';
        if (isAdmin) {
            const payslips = await Payslip.find().populate('employeeId', 'name email').sort({ createdAt: -1 });
            const data = payslips.map((p) => {
                const obj = p.toObject();
                return {
                    ...obj,
                    id: obj._id.toString(), // Convert ObjectId to string
                    employeeId: obj.employeeId?._id?.toString(), // Convert ObjectId to string
                };
            });
            res.status(200).json({ success: true, data, message: 'Payslips fetched successfully' });
        } else {
            const employee = await Employee.findOne({ userId: session.userId });
            if(!employee) {
                return res.status(404).json({ success: false, message: 'Employee not found' });
            }
            const payslips = await Payslip.find({ employeeId: employee._id }).populate('employeeId', 'name email').sort({ createdAt: -1 });
            const data = payslips.map((p) => {
                const obj = p.toObject();
                return {
                    ...obj,
                    id: obj._id.toString(), // Convert ObjectId to string
                    employeeId: obj.employeeId?._id?.toString(), // Convert ObjectId to string
                };
            });
            res.status(200).json({ success: true, data, message: 'Payslips fetched successfully' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: `Failed to fetch payslips: ${error.message}` });
    }
};



//Get Payslip by ID
//GET  /api/payslip/:id
export const getPayslipById = async (req, res) => {
    try {
        const { id } = req.params;
        const payslip = await Payslip.findById(id).populate('employeeId', 'name email').lean();
        if (!payslip) {
            return res.status(404).json({ success: false, message: 'Payslip not found' });
        }
        const responseData = {
            ...payslip,
            id: payslip._id.toString(), // Convert ObjectId to string
            employeeId: payslip.employeeId?._id?.toString(), // Convert ObjectId to string
        };
        res.status(200).json({ success: true, data: responseData, message: 'Payslip fetched successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: `Failed to fetch payslip: ${error.message}` });
    }
};