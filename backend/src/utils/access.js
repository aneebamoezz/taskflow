export const isAdminOrOwner = (user) => ["owner", "admin"].includes(user.role);

// A task can only be assigned to the project owner or its members
export function canBeAssigned(userId, project) {
    const id = userId.toString();
    return project.owner.toString() === id
        || project.members.some((member) => member.toString() === id);
}

// Project access: app admin/owner, project owner, or project member
export function canAccessProject(user, project) {
    if (isAdminOrOwner(user)) return true;
    if (!project) return false;
    return project.owner.toString() === user.id
        || project.members.some((member) => member.toString() === user.id);
}
