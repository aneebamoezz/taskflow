import { Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatTaskCode } from '@/utils/taskCode';

// Task ka number dikhata hai, click karne par copy hota hai
export default function TaskCode({ number, projectName }) {
  const code = formatTaskCode(number, projectName);
  if (!code) return null;

  const handleCopy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`${code} copied!`);
    } catch (error) {
      console.log("Error copying task code", error);
      toast.error("Failed to copy");
    }
  };

  return (
    <button type="button" onClick={handleCopy} title="Copy to clipboard"
      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer whitespace-nowrap">
      {code}
      <Copy size={12} />
    </button>
  );
}
