import { useFlashToast } from '@/hooks/use-flash-toast';
import { useAppearance } from '@/hooks/use-appearance';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

function Toaster({ ...props }: ToasterProps) {
    const { appearance } = useAppearance();

    useFlashToast();

    return (
        <Sonner
            theme={appearance}
            className="toaster group"
            position="bottom-right"
            closeButton
            toastOptions={{
                classNames: {
                    toast: 'border-border bg-popover text-popover-foreground shadow-[0_8px_24px_rgba(28,28,26,0.12)]',
                    title: 'text-sm font-medium',
                    description: 'text-sm text-muted-foreground',
                    success: 'border-olive/30',
                    error: 'border-destructive/25',
                    warning: 'border-olive/25',
                    info: 'border-border',
                },
            }}
            style={
                {
                    '--normal-bg': 'var(--popover)',
                    '--normal-text': 'var(--popover-foreground)',
                    '--normal-border': 'var(--border)',
                } as React.CSSProperties
            }
            {...props}
        />
    );
}

export { Toaster };
