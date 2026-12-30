import mongoose from "mongoose";

const isBlank = (value) => typeof value !== "string" || !value.trim();
const isBadDate = (value) => Boolean(value) && isNaN(new Date(value).getTime());

// Each function returns the first error message, or null if everything is valid.
// When isUpdate is true, fields that were not sent are not checked.
export function validateProject({ name, members, description, status, dueDate } = {}, isUpdate = false) {
    const skip = (value) => isUpdate && value === undefined;

    if (!skip(name) && isBlank(name)) return "Project name is required";
    if (!skip(description) && isBlank(description)) return "Description is required";
    if (status !== undefined && !["active", "review", "done", "hold"].includes(status)) return "Invalid status";
    if (isBadDate(dueDate)) return "Invalid due date";
    if (members !== undefined && (!Array.isArray(members) || !members.every((id) => mongoose.isValidObjectId(id)))) {
        return "Invalid members";
    }
    return null;
}

export function validateTask({ title, description, project, assignedTo, status, priority, dueDate } = {}, isUpdate = false) {
    const skip = (value) => isUpdate && value === undefined;

    if (!skip(title) && isBlank(title)) return "Task title is required";
    if (!skip(description) && isBlank(description)) return "Description is required";
    if (!skip(project) && !mongoose.isValidObjectId(project)) return "Valid project is required";
    if (assignedTo && !mongoose.isValidObjectId(assignedTo)) return "Invalid assigned member";
    if (status !== undefined && !["todo", "inprogress", "done"].includes(status)) return "Invalid status";
    if (priority !== undefined && !["low", "med", "high"].includes(priority)) return "Invalid priority";
    if (isBadDate(dueDate)) return "Invalid due date";
    return null;
}

export function validateProfile({ name, email } = {}) {
    if (isBlank(name)) return "Name is required";
    if (isBlank(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Valid email is required";
    return null;
}

export function validateComment({ text } = {}) {
    return isBlank(text) ? "Comment cannot be empty" : null;
}
