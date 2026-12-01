import { Router } from "express"
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from "../controllers/employeeController.js"
import { protect, admin } from "../middleware/auth.js";

const employeesRouter = Router();

employeesRouter.get("/", protect, admin, getEmployees)
employeesRouter.post("/", protect, admin, createEmployee)
employeesRouter.put("/:id", protect, admin, updateEmployee)
employeesRouter.delete("/:id", protect, admin, deleteEmployee)

export default employeesRouter;