export const isAdminOrOwner = (user) => ["owner", "admin"].includes(user.role);

// Project tak pohanch: app ka admin/owner, project ka owner, ya project ka member
export function canAccessProject(user, project) {
    if (isAdminOrOwner(user)) return true;
    if (!project) return false;
    return project.owner.toString() === user.id
        || project.members.some((member) => member.toString() === user.id);
}
