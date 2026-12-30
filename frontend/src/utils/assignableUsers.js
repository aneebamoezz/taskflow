// A task can only be assigned to the project owner or its members
export const getAssignableUsers = (project) => {
  if (!project) return [];
  const people = [project.owner, ...(project.members || [])].filter(Boolean);
  // Avoid showing the owner twice if they are also a member
  return people.filter((person, index) => people.findIndex((p) => p._id === person._id) === index);
};
