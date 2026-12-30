import api from '@/api/axios';
import AppearanceSection from '@/components/settings/AppearanceSection';
import DeleteAccountSection from '@/components/settings/DeleteAccountSection';
import MembersSection from '@/components/settings/MembersSection';
import NotificationsSection from '@/components/settings/NotificationsSection';
import PasswordSection from '@/components/settings/PasswordSection';
import ProfileInfoSection from '@/components/settings/ProfileInfoSection';
import ProfilePictureSection from '@/components/settings/ProfilePictureSection';
import { Bell, Lock, Palette, Trash2, User, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useOutletContext } from 'react-router-dom';

const groups = [
  { title: "Account", tabs: [
    { id: "profile", label: "Profile", icon: User, text: "Update your photo and personal information" },
    { id: "password", label: "Password", icon: Lock, text: "Change your account password" },
    { id: "notifications", label: "Notifications", icon: Bell, text: "Choose what you want to be notified about" },
    { id: "appearance", label: "Appearance", icon: Palette, text: "Choose how TaskFlow looks" },
  ] },
  { title: "Workspace", tabs: [{ id: "members", label: "Members", icon: Users, text: "Everyone who uses this app" }] },
  { title: "Danger", tabs: [{ id: "delete", label: "Delete account", icon: Trash2, text: "Permanently remove your account" }] },
];
const allTabs = groups.flatMap((group) => group.tabs);

export default function SettingPage() {
  const { setHeaderConfig } = useOutletContext();
  const [activeTab, setActiveTab] = useState("profile");
  const [account, setAccount] = useState(null); // used for notifications and passwordChangedAt

  useEffect(() => {
    setHeaderConfig({ title: "Settings", actionButton: null, viewToggle: null });

    const fetchAccount = async () => {
      try {
        const res = await api.get("/auth/me");
        setAccount(res.data);
      } catch (error) {
        console.log("Error fetching account", error);
        toast.error("Failed to load settings");
      }
    };
    fetchAccount();
  }, [setHeaderConfig]);

  const handleAccountChange = (changes) => setAccount((prev) => ({ ...prev, ...changes }));
  const current = allTabs.find((tab) => tab.id === activeTab);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">
      <nav className="flex flex-col gap-1">
        {groups.map((group) => (
          <div key={group.title} className="mb-3">
            <p className="text-xs text-muted-foreground font-semibold px-3 mb-1">{group.title}</p>
            {group.tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-2 text-left px-3 py-2 rounded-md text-sm cursor-pointer ${activeTab === id ? "bg-primary/10 font-medium" : "hover:bg-accent"} ${id === "delete" ? "text-red-500" : ""}`}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="max-w-xl">
        <h1 className="font-semibold text-xl">{current.label}</h1>
        <p className="text-sm text-muted-foreground mb-5">{current.text}</p>

        {activeTab === "profile" && <><ProfilePictureSection /><ProfileInfoSection /></>}
        {activeTab === "password" && <PasswordSection account={account} onAccountChange={handleAccountChange} />}
        {activeTab === "notifications" && <NotificationsSection account={account} onAccountChange={handleAccountChange} />}
        {activeTab === "appearance" && <AppearanceSection />}
        {activeTab === "members" && <MembersSection />}
        {activeTab === "delete" && <DeleteAccountSection />}
      </div>
    </div>
  );
}
