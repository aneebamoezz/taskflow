// Task sirf project ke owner ya members ko assign ho sakta hai
export const getAssignableUsers = (project) => {
  if (!project) return [];
  const people = [project.owner, ...(project.members || [])].filter(Boolean);
  // Owner members mein bhi ho to do dafa na aaye
  return people.filter((person, index) => people.findIndex((p) => p._id === person._id) === index);
};
