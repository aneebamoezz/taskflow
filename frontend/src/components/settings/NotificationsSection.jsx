import api from '@/api/axios';
import toast from 'react-hot-toast';

const options = [
  { key: "taskAssigned", title: "Task assigned to me", text: "Get notified when a task is assigned to you" },
  { key: "dueReminder", title: "Task due date reminder", text: "Receive a reminder 24 hours before the due date" },
  { key: "projectUpdates", title: "Project updates", text: "Notify when a project's status changes" },
  { key: "memberJoined", title: "New team member joined", text: "Alert when someone joins the team" },
];

export default function NotificationsSection({ account, onAccountChange }) {
  const settings = account?.notifications;

  const handleToggle = async (key) => {
    const previous = settings;
    onAccountChange({ notifications: { ...settings, [key]: !settings[key] } });
    try {
      await api.put("/auth/notifications", { [key]: !previous[key] });
    } catch (error) {
      console.log("Error updating notifications", error);
      onAccountChange({ notifications: previous }); // undo if saving fails
      toast.error(error.response?.data?.message || "Failed to save");
    }
  };

  return (
    <div className="bg-card rounded-lg px-5 py-2 border shadow-sm">
      <p className="bg-muted rounded-md px-3 py-2 text-xs my-3">Your choices are saved, but TaskFlow does not send notifications yet.</p>
      {!settings ? (
        <p className="text-sm text-muted-foreground py-3">Loading...</p>
      ) : options.map(({ key, title, text }) => (
        <div key={key} className="flex justify-between items-center gap-4 py-3 border-t">
          <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-muted-foreground">{text}</p>
          </div>
          <button type="button" role="switch" aria-checked={settings[key]} aria-label={title} onClick={() => handleToggle(key)}
            className={`w-10 h-6 shrink-0 rounded-full p-0.5 transition-colors cursor-pointer ${settings[key] ? "bg-primary" : "bg-gray-400"}`}>
            <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${settings[key] ? "translate-x-4" : ""}`} />
          </button>
        </div>
      ))}
    </div>
  );
}
