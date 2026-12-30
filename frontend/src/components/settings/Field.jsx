import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

// Form input with label, red asterisk and error, plus a show/hide button for passwords
export default function Field({ label, type = "text", value, onChange, error, required = true, ...props }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <label className="block mb-4">
      <span className="block text-sm font-medium mb-1">{label} {required && <span className="text-red-500">*</span>}</span>
      <span className="relative block">
        <input
          type={isPassword && visible ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full border rounded-md px-3 h-10 text-sm bg-background text-foreground outline-none focus:ring-2 disabled:bg-muted disabled:text-muted-foreground ${isPassword ? "pr-10" : ""} ${error ? "border-red-500 focus:ring-red-200" : "focus:ring-primary/30"}`}
          {...props}
        />
        {isPassword && (
          <button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer">
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </span>
      {error && <span className="block text-xs text-red-500 mt-1">{error}</span>}
    </label>
  );
}
