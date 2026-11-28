import Attendance from "../models/Attendance.js";
import Employee from "../models/Employee.js";


// Clock in /out for the employee
//POST  /api/attendance/clock
export const clockInOut = async(req, res) => {
    try{
        const session = req.session;
        const employee = await Employee.findOne({userId: session.userId});
        if(!employee){
            return res.status(404).json({ message: 'Employee not found' });
        }
        if(employee.isDeleted){
            return res.status(400).json({ message: 'Cannot clock in/out for a deleted employee' });
        }
        const today = new Date();
        const attendance = await Attendance.findOne({ employeeId: employee._id, date: today.toISOString().split('T')[0] });

        const now = new Date();
        if(!attendance){
            // If no attendance record exists for today, create one and clock in
            const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 0);
            const newAttendance = new Attendance({
                employeeId: employee._id,
                date: today.toISOString().split('T')[0],
                checkIn: now,
                status: isLate ? 'LATE' : 'ON TIME',
            });
            await newAttendance.save();
            return res.status(200).json({ success: true, message: 'Clocked in successfully', type:"CHECK_IN", data: newAttendance });
        } else if(!attendance.checkOut){
            // If attendance record exists and checkOut is not set, clock out
            attendance.checkOut = now;
            const workingHours = (attendance.checkOut - attendance.checkIn) / (1000 * 60 * 60);
            attendance.workingHours = workingHours;
            let dayType = 'REGULAR';
            if(workingHours > 8){
                dayType = 'OVERTIME';
            }
            else if(workingHours <= 3){
                dayType = 'SHORT DAY';
            }
            else if(workingHours >= 6){
                dayType = 'FULL DAY';
            }
            else if(workingHours < 6){
                dayType = 'HALF DAY';
            }
            else dayType = 'ABSENT';
            attendance.dayType = dayType;
            await attendance.save();
            return res.status(200).json({ success: true, message: 'Clocked out successfully', type:"CHECK_OUT", data: attendance });
        }
        else{
            return res.status(400).json({ success: true, message: 'Clocked out successfully', type:"CHECK_OUT", data: attendance });
        }
    } catch(error){
        console.error("Error clocking in/out:", error);
        res.status(500).json({ message: 'Error clocking in/out' });
    }
}



// Get attendance records for the employee
//GET  /api/attendance/fetch
export const getAttendanceRecords = async(req, res) => {
    try{
        const session = req.session;
        const employee = await Employee.findOne({userId: session.userId});
        if(!employee){
            return res.status(404).json({ message: 'Employee not found' });
        }
        else if(employee.isDeleted){
            return res.status(400).json({ message: 'Cannot fetch attendance records of a deleted employee' });
        }
        const limit = parseInt(req.query.limit) || 30; // Default limit to 30 if not provided
        const attendanceRecords = await Attendance.find({ employeeId: employee._id }).sort({ date: -1 }).limit(limit);
        res.status(200).json({
            data: attendanceRecords,
            employee: {
                idDeleted: employee.isDeleted,
            },
            message: 'Attendance records fetched successfully',
            success: true
        });
    } catch(error){
        console.error("Error fetching attendance records:", error);
        res.status(500).json({ message: 'Error fetching attendance records' });
    }
}