import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({
    Empid: Number,
    Name: String,
    Email: String,
    Designation: String,
    MOB: String,
    DOJ: Date,
    Department: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
    Salary: Number,
    Status: { type: String, enum: ["Active", "Inactive"], default: "Active" }
});

const Employee = mongoose.model("Employee", employeeSchema);
export default Employee;
