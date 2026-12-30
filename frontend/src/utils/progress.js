// Percentage of the project's tasks that are completed (0 to 100)
export const getProgress = (tasks, projectId) => {
  const projectTasks = tasks.filter((task) => task.project?._id === projectId);
  if (projectTasks.length === 0) return 0;

  const doneCount = projectTasks.filter((task) => task.status === "done").length;
  return Math.round((doneCount / projectTasks.length) * 100);
};
