import mongoose from "mongoose";

const leaveSchema = new mongoose.Schema({
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    type: { type: String, enum: ["Casual", "Sick", "Earned"] },
    from: String,
    to: String,
    days: Number,
    reason: String,
    status: { type: String, default: "Pending", enum: ["Pending", "Approved", "Rejected"] }
});

export default mongoose.model("Leave", leaveSchema);
