import {Router} from 'express';
import { clockInOut, getAttendanceRecords } from '../controllers/attendanceController.js';
import { protect } from '../middleware/auth.js';

const attendanceRouter = Router();

attendanceRouter.post('/clock', protect, clockInOut);
attendanceRouter.get('/records', protect, getAttendanceRecords);

export default attendanceRouter;