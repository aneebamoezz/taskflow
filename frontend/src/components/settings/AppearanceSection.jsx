import { useTheme } from '@/context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

export default function AppearanceSection() {
  const { theme, toggleTheme } = useTheme();
  const themes = [{ value: "light", label: "Light", icon: Sun }, { value: "dark", label: "Dark", icon: Moon }];

  return (
    <div className="bg-card rounded-lg p-5 border shadow-sm">
      <h2 className="font-semibold mb-4">Theme</h2>
      <div className="grid grid-cols-2 gap-3">
        {themes.map(({ value, label, icon: Icon }) => (
          <button key={value} type="button" aria-pressed={theme === value} onClick={() => theme !== value && toggleTheme()}
            className={`flex items-center justify-center gap-2 h-16 rounded-md border text-sm font-medium cursor-pointer ${theme === value ? "border-primary ring-2 ring-primary/30" : "hover:bg-accent"}`}>
            <Icon size={18} /> {label}
          </button>
        ))}
      </div>
    </div>
  );
}
