import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const roleStyles = { owner: "bg-blue-100 text-blue-700", admin: "bg-purple-100 text-purple-700", member: "bg-green-100 text-green-700" };

export default function MembersSection() {
  const { user } = useAuth();
  const [members, setMembers] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await api.get("/auth/users");
        setMembers(res.data);
      } catch (error) {
        console.log("Error fetching members", error);
        setFailed(true);
      }
    };
    fetchMembers();
  }, []);

  if (failed) return <p className="text-sm text-red-500">Failed to load members</p>;
  if (!members) return <p className="text-sm text-muted-foreground">Loading...</p>;

  return (
    <>
      <div className="bg-card rounded-lg border shadow-sm divide-y">
        {members.map((member) => (
          <div key={member._id} className="flex items-center gap-3 px-5 py-3">
            <span className="w-9 h-9 shrink-0 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold overflow-hidden">
              {member.avatar ? <img src={member.avatar} alt="" className="w-full h-full object-cover" /> : member.name?.charAt(0).toUpperCase()}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate"><span className="capitalize">{member.name}</span>{member._id === user?.id && " (You)"}</p>
              <p className="text-xs text-muted-foreground truncate">{member.email}</p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${roleStyles[member.role]}`}>{member.role}</span>
          </div>
        ))}
      </div>
      <Link to="/team" className="inline-block mt-3 text-sm text-primary hover:underline">Go to Team page →</Link>
    </>
  );
}
