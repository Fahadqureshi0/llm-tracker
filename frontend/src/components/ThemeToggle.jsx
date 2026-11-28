import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "../ThemeContext";

const options = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

// onChange is optional: pages with an account also save the choice to the backend
export default function ThemeToggle({ onChange }) {
  const { theme, setTheme } = useTheme();

  function pick(value) {
    if (onChange) onChange(value);
    else setTheme(value);
  }

  return (
    <div className="inline-flex bg-soft rounded-lg p-1" role="group" aria-label="Theme">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={theme === value}
          onClick={() => pick(value)}
          className={
            "p-1.5 rounded-md " +
            (theme === value ? "bg-panel text-ink shadow-sm" : "text-muted hover:text-ink")
          }
        >
          <Icon size={16} />
        </button>
      ))}
    </div>
  );
}