import LeaveApplication from '../models/LeaveApplication.js';
import Employee from '../models/Employee.js'; 

//Create Leave
//POST  /api/leave
export const createLeave = async (req, res) => {
  try {
    const session = req.session; // Get the session from the request
    const employee = await Employee.findOne({ userId: session.userId }); // Find the employee based on the userId in the session
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    if(employee.isDeleted){
      return res.status(403).json({ success: false, message: 'Employee is deleted and cannot apply for leave' });
    }
    const { employeeId, startDate, endDate, type, reason } = req.body;
    if(!employeeId || !startDate || !endDate || !type || !reason) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ success: false, message: 'Start date cannot be after end date' });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set time to midnight for accurate comparison
    if (new Date(startDate) < today || new Date(endDate) < today) {
      return res.status(400).json({ success: false, message: 'Leave dates cannot be in the past' });
    }
    const leaveApplication = await LeaveApplication.create({
      employeeId: employee._id,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      type,
      reason,
      status: 'Pending', // Default status
    });
    return res.status(201).json({success: true, message: 'Leave application created successfully', data: leaveApplication});
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};


//Get All Leaves
//GET  /api/leave
export const getAllLeaves = async (req, res) => {
  try {
    const session = req.session; // Get the session from the request
    const isAdmin = session.role === 'admin'; // Check if the user is an admin
    if(isAdmin) {
      const status = req.query.status; // Get the status from query parameters
      const filter = status ? { status } : {}; // If status is provided, filter by it
      const leaveApplications = await LeaveApplication.find(filter).populate('employeeId', 'name email').sort({ createdAt: -1 }); // Sort by creation date in descending order
      const data = leaveApplications.map((l) => {
        const obj = l.toObject();
        return{
          ...obj,
          id: obj._id.toString(), // Convert ObjectId to string
          employeeId: obj.employeeId?._id?.toString(), // Convert ObjectId to string
        }
      })
      return res.status(200).json({success: true, data: data});
    }
    else {
      const employee = await Employee.findOne({ userId: session.userId }).lean(); // Find the employee based on the userId in the session
      if (!employee) {
        return res.status(404).json({ success: false, message: 'Employee not found' });
      }
      const leaveApplications = await LeaveApplication.find({ employeeId: employee._id }).populate('employeeId', 'name email').sort({ createdAt: -1 });
      const data = leaveApplications.map((l) => {
        const obj = l.toObject();
        return{
          ...obj,
          id: obj._id.toString(), // Convert ObjectId to string
          employeeId: obj.employeeId?._id?.toString(), // Convert ObjectId to string
        }
      })
      return res.status(200).json({success: true, data: data});
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch leave applications' });
  }
};


//Update Leave Status
//PATCH  /api/leave/:id
export const updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const leaveApplication = await LeaveApplication.findByIdAndUpdate(id, { status }, { new: true }, {returnDocument: 'after'});

    return res.status(200).json({success: true, message: 'Leave status updated successfully', data: leaveApplication});
  } catch (error) {
    return res.status(400).json({ success: false, message: "Failed to update leave status" });
  }
};
