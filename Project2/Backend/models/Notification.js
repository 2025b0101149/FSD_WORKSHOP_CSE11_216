import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    message: String,
    read: { type: Boolean, default: false }
});

export default mongoose.model("Notification", notificationSchema);
