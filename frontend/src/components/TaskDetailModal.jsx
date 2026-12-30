import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext';
import { CalendarDays, CalendarPlus, CircleDashed, CircleUser, FolderKanban, History, MoreVertical, Pencil, Signal, Trash2, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getAssignableUsers } from '@/utils/assignableUsers';
import TaskCode from './TaskCode';

const getInitials = (name) => name ? name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase() : "?";
const formatDate = (date) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// "5 minutes ago", or the full date if older than a week
const timeAgo = (date) => {
  const minutes = Math.floor((Date.now() - new Date(date)) / 60000);
  const plural = (count, unit) => `${count} ${unit}${count === 1 ? "" : "s"} ago`;
  if (minutes < 1) return "just now";
  if (minutes < 60) return plural(minutes, "minute");
  if (minutes < 60 * 24) return plural(Math.floor(minutes / 60), "hour");
  if (minutes < 60 * 24 * 7) return plural(Math.floor(minutes / (60 * 24)), "day");
  return formatDate(date);
};

function Avatar({ name }) {
  return (
    <span className="w-6 h-6 shrink-0 rounded-full bg-purple-200 text-purple-600 flex items-center justify-center text-[10px] font-medium">
      {getInitials(name)}
    </span>
  );
}

// One row in Properties: icon + label, then the value
function Property({ icon: Icon, label, children }) {
  return (
    <div className="flex items-center min-h-9 text-sm">
      <span className="w-36 shrink-0 flex items-center gap-2 text-muted-foreground">
        <Icon size={15} /> {label}
      </span>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

export default function TaskDetailModal({ task, onClose, onCommentAdded }) {
  const { user } = useAuth();
  const isAdminOrOwner = ["owner", "admin"].includes(user?.role);

  const [projects, setProjects] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");
  const [showAllComments, setShowAllComments] = useState(false);
  const [openCommentId, setOpenCommentId] = useState(null);

  const isOpen = Boolean(task);
  useEffect(() => {
    if (!isOpen) return;
    const fetchProjects = async () => {
      try {
        const res = await api.get("/projects");
        setProjects(res.data);
      } catch (err) {
        console.log("Error fetching projects", err);
      }
    };
    fetchProjects();
  }, [isOpen]);

  const showError = (err, fallback) => {
    console.log("Error:", err);
    toast.error(err.response?.data?.message || fallback);
  };

  // Updates one or more fields, e.g. updateField({ status: "done" })
  const updateField = async (changes) => {
    try {
      await api.put(`/tasks/${task._id}`, changes);
      toast.success("Task updated!");
      onCommentAdded();
    } catch (err) {
      showError(err, "Failed to update task");
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return toast.error("Comment cannot be empty");
    try {
      await api.post(`/tasks/${task._id}/comments`, { text: commentText });
      setCommentText("");
      onCommentAdded();
    } catch (err) {
      showError(err, "Failed to add comment");
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editText.trim()) return toast.error("Comment cannot be empty");
    try {
      await api.patch(`/tasks/${task._id}/comments/${commentId}`, { text: editText });
      setEditingCommentId(null);
      setEditText("");
      onCommentAdded();
    } catch (err) {
      showError(err, "Failed to edit comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/tasks/${task._id}/comments/${commentId}`);
      setOpenCommentId(null);
      onCommentAdded();
    } catch (err) {
      showError(err, "Failed to delete comment");
    }
  };

  if (!task) return null;

  // The creator is saved in the "Task created" activity
  const creatorName = task.activity.find((a) => a.action === "Task created")?.user?.name;
  const users = getAssignableUsers(projects.find((p) => p._id === task.project?._id));
  const dueDate = task.dueDate?.slice(0, 10) || "";
  const isOverdue = task.status !== "done" && dueDate && dueDate < new Date().toLocaleDateString("en-CA");
  const visibleComments = showAllComments ? task.comments : task.comments.slice(0, 3);
  const fieldClass = "-ml-2 px-2 h-8 rounded-md bg-transparent hover:bg-accent outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer [&>option]:bg-card [&>option]:text-foreground";

  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/50 z-50">
      <div onClick={(e) => e.stopPropagation()} className="bg-card text-card-foreground h-full w-full max-w-3xl ml-auto overflow-y-auto shadow-2xl border-l">

        {/* Ticket number */}
        <div className="sticky top-0 z-30 bg-card border-b flex items-center justify-between px-6 h-12">
          <TaskCode number={task.number} projectName={task.project?.name} />
          <button aria-label="Close" onClick={onClose} className="ml-auto p-1 rounded text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5">
          <h2 className="text-xl font-semibold capitalize break-words">{task.title}</h2>
          <p className="mt-2 text-sm leading-6 whitespace-pre-line break-words first-letter:uppercase">{task.description}</p>
          <p className="mt-4 flex items-center justify-end gap-1 text-xs text-muted-foreground">
            <History size={13} /> Last updated {timeAgo(task.updatedAt)}
          </p>

          {/* Properties */}
          <h3 className="mt-6 mb-2 text-sm font-semibold">Properties</h3>
          <Property icon={CircleDashed} label="Status">
            <select aria-label="Status" value={task.status} onChange={(e) => updateField({ status: e.target.value })} className={fieldClass}>
              <option value="todo">To do</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Completed</option>
            </select>
          </Property>
          <Property icon={Users} label="Assignee">
            <select aria-label="Assignee" value={task.assignedTo?._id || ""} onChange={(e) => updateField({ assignedTo: e.target.value || null })} className={`${fieldClass} max-w-full capitalize`}>
              <option value="">Unassigned</option>
              {/* Show the current assignee while the list loads, or if they are no longer a member */}
              {task.assignedTo && !users.some((u) => u._id === task.assignedTo._id) && (
                <option value={task.assignedTo._id}>{task.assignedTo.name}</option>
              )}
              {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
            </select>
          </Property>
          <Property icon={Signal} label="Priority">
            <select aria-label="Priority" value={task.priority} onChange={(e) => updateField({ priority: e.target.value })}
              className={`${fieldClass} font-medium ${task.priority === "high" ? "text-red-600" : task.priority === "med" ? "text-orange-600" : "text-green-600"}`}>
              <option value="high">High</option>
              <option value="med">Medium</option>
              <option value="low">Low</option>
            </select>
          </Property>
          <Property icon={FolderKanban} label="Project">
            <span className="capitalize">{task.project?.name || "Unknown"}</span>
          </Property>
          <Property icon={CircleUser} label="Created by">
            <span className="flex items-center gap-2"><Avatar name={creatorName} /> <span className="capitalize">{creatorName || "Unknown"}</span></span>
          </Property>
          <Property icon={CalendarDays} label="Due date">
            {/* onBlur: save once the full date is entered, not on every key press */}
            <input key={`${task._id}-${dueDate}`} type="date" aria-label="Due date" defaultValue={dueDate}
              onBlur={(e) => { if (e.target.value && e.target.value !== dueDate) updateField({ dueDate: e.target.value }); }}
              className={`${fieldClass} ${isOverdue ? "text-red-500" : ""}`} />
          </Property>
          <Property icon={CalendarPlus} label="Created">
            <span>{formatDate(task.createdAt)}</span>
          </Property>

          {/* Activity */}
          <h3 className="mt-8 mb-3 text-base font-semibold">Activity</h3>
          <div className="space-y-3">
            {task.activity.map((activity) => (
              <div key={activity._id} className="flex items-center gap-2 text-xs">
                <Avatar name={activity.user?.name} />
                <p className="text-muted-foreground">
                  <span className="font-medium text-foreground capitalize">{activity.user?.name || "Unknown"}</span>
                  {" · "}{activity.action}{" · "}{timeAgo(activity.createdAt)}
                </p>
              </div>
            ))}
          </div>

          {/* Comments */}
          <h3 className="mt-8 mb-3 text-base font-semibold">Comments ({task.comments.length})</h3>
          <div className="space-y-3">
            {visibleComments.map((comment) => {
              const isAuthor = comment.user?._id === user?.id;
              return (
                <div key={comment._id} className="border rounded-lg p-3 relative">
                  <div className="flex items-center gap-2 text-xs">
                    <Avatar name={comment.user?.name} />
                    <span className="font-medium capitalize">{comment.user?.name || "Unknown"}</span>
                    <span className="text-muted-foreground">{timeAgo(comment.createdAt)}</span>
                    {/* Menu is only for the author or admin/owner */}
                    {(isAuthor || isAdminOrOwner) && (
                      <button aria-label="Comment options" onClick={() => setOpenCommentId(openCommentId === comment._id ? null : comment._id)}
                        className="ml-auto text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent cursor-pointer">
                        <MoreVertical size={14} />
                      </button>
                    )}
                  </div>

                  {openCommentId === comment._id && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setOpenCommentId(null)} />
                      <div className="absolute right-3 top-10 bg-card border rounded-md shadow-md z-20 w-28 overflow-hidden text-xs">
                        {isAuthor && (
                          <button onClick={() => { setEditingCommentId(comment._id); setEditText(comment.text); setOpenCommentId(null); }} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent cursor-pointer">
                            <Pencil size={12} /> Edit
                          </button>
                        )}
                        <button onClick={() => handleDeleteComment(comment._id)} className="w-full flex items-center gap-2 px-3 py-2 text-red-500 hover:bg-accent cursor-pointer">
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </>
                  )}

                  {editingCommentId === comment._id ? (
                    <div className="flex gap-2 mt-2">
                      <input aria-label="Edit comment" value={editText} onChange={(e) => setEditText(e.target.value)} className="border rounded-md px-2 h-8 text-sm flex-1 bg-background" />
                      <button onClick={() => handleEditComment(comment._id)} className="bg-primary text-primary-foreground px-3 h-8 rounded-md text-xs cursor-pointer">Save</button>
                      <button onClick={() => { setEditingCommentId(null); setEditText(""); }} className="border px-3 h-8 rounded-md text-xs hover:bg-accent cursor-pointer">Cancel</button>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm whitespace-pre-line break-words first-letter:uppercase">{comment.text}</p>
                  )}
                </div>
              );
            })}
            {task.comments.length > 3 && (
              <button onClick={() => setShowAllComments(!showAllComments)} className="text-xs text-primary hover:underline cursor-pointer">
                {showAllComments ? "Show less" : `Show ${task.comments.length - 3} more`}
              </button>
            )}
          </div>

          {/* New comment */}
          <div className="mt-3 border rounded-lg p-2 focus-within:ring-2 focus-within:ring-primary/30">
            <textarea aria-label="Add comment" placeholder="Add comment" rows={2} value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full px-1 text-sm bg-transparent resize-none outline-none placeholder:text-muted-foreground" />
            <div className="flex justify-end">
              <button onClick={handleAddComment} disabled={!commentText.trim()} className="bg-primary text-primary-foreground px-3 h-8 rounded-md text-xs font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                Comment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
