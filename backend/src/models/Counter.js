import mongoose from "mongoose";

// Stores the last number used, e.g. { _id: "task", value: 12 }
const counterSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    value: { type: Number, default: 0 }
});

const Counter = mongoose.model("Counter", counterSchema);

// $inc adds 1 inside the database, so two tasks never get the same number
export async function getNextTaskNumber() {
    const counter = await Counter.findOneAndUpdate(
        { _id: "task" },
        { $inc: { value: 1 } },
        { returnDocument: "after", upsert: true }
    );
    return counter.value;
}

export default Counter;
