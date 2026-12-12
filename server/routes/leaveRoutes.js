import { Router } from 'express';
import { protect, admin } from '../middleware/auth.js';
import { createLeave, getAllLeaves, updateLeaveStatus } from '../controllers/LeaveController.js';


const leaveRouter = Router();

leaveRouter.post('/', protect, createLeave);
leaveRouter.get('/', protect, getAllLeaves);
leaveRouter.patch('/:id', protect, admin, updateLeaveStatus);

export default leaveRouter;