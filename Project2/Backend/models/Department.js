import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema({
    name: String,
    description: String,
    manager: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" }
});

export default mongoose.model("Department", departmentSchema);
