import mongoose from "mongoose";

const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  major: { type: String, required: true },
});

export default mongoose.models.Student || mongoose.model("Student", StudentSchema);
