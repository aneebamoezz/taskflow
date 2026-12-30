import mongoose from "mongoose";

// Aakhri diya hua number yaad rakhta hai, maslan { _id: "task", value: 12 }
const counterSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    value: { type: Number, default: 0 }
});

const Counter = mongoose.model("Counter", counterSchema);

// $inc database ke andar hi +1 karta hai, is liye do tasks ko ek hi number nahi milta
export async function getNextTaskNumber() {
    const counter = await Counter.findOneAndUpdate(
        { _id: "task" },
        { $inc: { value: 1 } },
        { returnDocument: "after", upsert: true }
    );
    return counter.value;
}

export default Counter;
