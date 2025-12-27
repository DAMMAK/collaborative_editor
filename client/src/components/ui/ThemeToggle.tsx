import { Moon, Sun, Monitor } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';

export function ThemeToggle() {
    const { theme, setTheme } = useThemeStore();

    const themes = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'system', icon: Monitor, label: 'System' },
    ] as const;

    return (
        <div className="flex items-center gap-1 p-1 rounded-lg bg-secondary/50 backdrop-blur-sm">
            {themes.map(({ value, icon: Icon, label }) => (
                <button
                    key={value}
                    onClick={() => setTheme(value)}
                    className={`
                        p-2 rounded-md transition-all duration-200
                        ${theme === value
                            ? 'bg-primary text-primary-foreground shadow-lg scale-105'
                            : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                        }
                    `}
                    title={label}
                >
                    <Icon className="h-4 w-4" />
                </button>
            ))}
        </div>
    );
}
