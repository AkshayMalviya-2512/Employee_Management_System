import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import LeaveApplication from '../models/LeaveApplication.js';
import Payslip from '../models/Payslip.js';
import { DEPARTMENTS } from '../constants/departments.js';


//Get dashboard for employee admin
//GET  /api/dashboard
export const getDashboard = async (req, res) => {
  try {
    const session = req.session; // Get the session from the request
    if(session.role === 'ADMIN') {
        const [totalEmployees, pendingLeaves, todayAttendance] = await Promise.all([
            Employee.countDocuments({isDeleted: { $ne: true }}),
            Attendance.countDocuments({ 
                date: {
                    $gte: new Date(new Date().setHours(0, 0, 0, 0)), // Start of today
                    $lt: new Date(new Date().setHours(23, 59, 59, 999)) // End of today
                } 
            }),
            LeaveApplication.countDocuments({ status: 'PENDING' }),
            Payslip.countDocuments()
        ]);
        return res.status(200).json({
            role: "ADMIN",
            totalEmployees,
            totalDepartments: DEPARTMENTS.length,
            pendingLeaves,
            todayAttendance
        });
    } else {
        const employee = await Employee.findOne({ email: session.userId }).lean();
        if (!employee) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }
        const today = new Date();
        const [currentMonthAttendance, pendingLeaves, latestPayslip] = await Promise.all([
            Attendance.countDocuments({
                employeeId: employee._id,
                date: {
                    $gte: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0), // Start of today
                    $lt: new Date(today.getFullYear(), today.getMonth()+1, today.getDate(), 23, 59, 59, 999)
                }
            }),
            LeaveApplication.countDocuments({ employeeId: employee._id, status: 'PENDING' }),
            Payslip.findOne({ employeeId: employee._id }).sort({ createdAt: -1 }).lean(),
        ]);
        return res.status(200).json({
            role: "EMPLOYEE",
            employee: {...employee, id:employee._id.toString()},
            currentMonthAttendance,
            pendingLeaves,
            latestPayslip: latestPayslip ? { ...latestPayslip, id: latestPayslip._id.toString() } : null
        });
    }
  } catch (error) {
    console.log("Error fetching dashboard data:", error);
    return res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
  }
}
