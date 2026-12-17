import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    date: String,
    checkIn: Date,
    checkOut: Date,
    hours: { type: Number, default: 0 },
    status: { type: String, default: "Present" }
});

export default mongoose.model("Attendance", attendanceSchema);
