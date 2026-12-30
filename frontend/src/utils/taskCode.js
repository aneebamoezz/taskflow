// ("TaskFlow", 1) -> "TASKFLOW_01", ("Website redesign", 12) -> "WEBSITE_REDESIGN_12"
export const formatTaskCode = (number, projectName) => {
  if (!number) return "";
  const prefix = (projectName || "Task").trim().toUpperCase().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") || "TASK";
  return `${prefix}_${String(number).padStart(2, "0")}`;
};
