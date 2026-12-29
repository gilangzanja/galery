import { Moon, Sun } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';

export default function PublicThemeToggle() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const nextAppearance = isDark ? 'light' : 'dark';
    const Icon = isDark ? Sun : Moon;

    return (
        <button
            type="button"
            aria-label={`Switch to ${nextAppearance} mode`}
            aria-pressed={isDark}
            title={`Switch to ${nextAppearance} mode`}
            onClick={() => updateAppearance(nextAppearance)}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-ink/20 text-ink/65 transition-colors hover:border-ink/50 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
        >
            <Icon aria-hidden="true" size={16} />
        </button>
    );
}
