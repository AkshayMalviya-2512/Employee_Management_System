import Employee from '../models/Employee.js';


//Get profile
//GET  /api/profile/fetch
export const getProfile = async(req, res) => {
    try{
        const session = req.session;
        const employee = await Employee.findOne({userId: session.userId}); // Exclude password from the response

        if(!employee){
            // authenticated user is not an employee - return admin profile
            res.status(200).json({ 
                firstName: "Admin",
                lastName: "",
                email: session.email,
             })
        }
        return res.status(200).json(employee);
    } catch(error){
        res.status(500).json({ message: 'Error fetching profile' });
    }
}



//update profile
//PUT  /api/profile/update
export const updateProfile = async(req, res) => {
    try{
        const session = req.session;
        const { firstName, lastName, email } = req.body;
        const employee = await Employee.findOne(
            { userId: session.userId }
        );
        if(!employee){
            return res.status(404).json({ message: 'Employee not found' });
        }
        if(employee.isDeleted){
            return res.status(400).json({ message: 'Cannot update profile of a deleted employee' });
        }
        await Employee.findByIdAndUpdate(employee._id, { firstName, lastName, email }, { new: true });
        res.status(200).json({ message: 'Profile updated successfully' });
    } catch(error){
        res.status(500).json({ message: 'Error updating profile' });
    }
}