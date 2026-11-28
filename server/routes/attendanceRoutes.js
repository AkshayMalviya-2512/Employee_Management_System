import {Router} from 'express';
import { clockInOut, getAttendanceRecords } from '../controllers/attendanceController.js';
import { Protect } from '../middleware/authMiddleware.js';

const attendanceRouter = Router();

attendanceRouter.post('/clock', Protect, clockInOut);
attendanceRouter.get('/records', Protect, getAttendanceRecords);

export default attendanceRouter;