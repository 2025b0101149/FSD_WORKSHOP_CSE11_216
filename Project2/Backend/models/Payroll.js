import mongoose from "mongoose";

const payrollSchema = new mongoose.Schema({
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    month: String,
    name: String,
    designation: String,
    basic: Number,
    allowance: Number,
    deduction: Number,
    net: Number
});

export default mongoose.model("Payroll", payrollSchema);
