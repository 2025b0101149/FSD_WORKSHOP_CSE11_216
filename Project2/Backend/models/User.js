import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    email: String,
    password: String,
    role: { type: String, enum: ["Admin", "Manager", "Employee"] },
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" }
});

export default mongoose.model("User", userSchema);
