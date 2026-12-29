import { ArrowLeft, Check, Copy, Minus, Plus, X } from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import { MotionConfig, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useClipboard } from '@/hooks/use-clipboard';
import PublicThemeToggle from '@/components/public-theme-toggle';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogTitle,
} from '@/components/ui/dialog';

type Poster = {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    display_url: string | null;
    width: number;
    height: number;
    made_at: string | null;
    category: { name: string; slug: string } | null;
    tags: Array<{ name: string; slug: string }>;
    tools: Array<{ name: string; slug: string }>;
};

type Props = {
    poster: Poster;
};

export default function PosterShow({ poster }: Props) {
    const [, copy] = useClipboard();
    const [copied, setCopied] = useState(false);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const dragOrigin = useRef<{ x: number; y: number } | null>(null);
    const panOrigin = useRef({ x: 0, y: 0 });

    useEffect(() => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    }, [lightboxOpen]);

    useEffect(() => {
        if (!lightboxOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === '+' || event.key === '=') {
                setZoom((value) => Math.min(3, value + 0.25));
            }
            if (event.key === '-') {
                setZoom((value) => {
                    const next = Math.max(1, value - 0.25);
                    if (next === 1) setPan({ x: 0, y: 0 });
                    return next;
                });
            }
            if (event.key === 'ArrowLeft') {
                setPan((value) => ({ ...value, x: value.x + 24 }));
            }
            if (event.key === 'ArrowRight') {
                setPan((value) => ({ ...value, x: value.x - 24 }));
            }
            if (event.key === 'ArrowUp') {
                setPan((value) => ({ ...value, y: value.y + 24 }));
            }
            if (event.key === 'ArrowDown') {
                setPan((value) => ({ ...value, y: value.y - 24 }));
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lightboxOpen]);

    async function copyLink() {
        const success = await copy(window.location.href);
        setCopied(success);
        if (success) {
            window.setTimeout(() => setCopied(false), 1800);
        }
    }

    return (
        <MotionConfig reducedMotion="user">
            <>
                <Head title={`${poster.title} — Poster Gallery`}>
                    {poster.description && (
                        <meta name="description" content={poster.description} />
                    )}
                    {poster.display_url && (
                        <meta
                            property="og:image"
                            content={poster.display_url}
                        />
                    )}
                </Head>

                <main className="min-h-screen bg-canvas text-ink">
                    <motion.header
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-6 sm:px-8 lg:px-14"
                    >
                        <Link
                            href="/"
                            viewTransition
                            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.12em] uppercase"
                        >
                            <ArrowLeft aria-hidden="true" size={14} />
                            Collection
                        </Link>
                        <PublicThemeToggle />
                    </motion.header>

                    <section className="mx-auto grid max-w-[1440px] gap-8 px-5 pb-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-14">
                        <motion.button
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ duration: 0.65 }}
                            type="button"
                            onClick={() => setLightboxOpen(true)}
                            aria-label={`Open ${poster.title} full screen`}
                            className="flex min-h-[420px] items-center justify-center overflow-hidden rounded-[14px] bg-sage/50 p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive sm:min-h-[620px]"
                        >
                            {poster.display_url ? (
                                <img
                                    src={poster.display_url}
                                    alt={`${poster.title} poster`}
                                    className="max-h-[78vh] max-w-full object-contain"
                                    style={{
                                        aspectRatio: `${poster.width}/${poster.height}`,
                                    }}
                                />
                            ) : (
                                <span className="text-sm text-ink/50">
                                    Image unavailable
                                </span>
                            )}
                        </motion.button>

                        <motion.aside
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className="border-t border-ink/10 pt-6 lg:border-t-0 lg:border-l lg:px-8 lg:pt-2"
                        >
                            {poster.category && (
                                <p className="text-[10px] font-medium tracking-[0.18em] text-ink/50 uppercase">
                                    {poster.category.name}
                                </p>
                            )}
                            <h1 className="mt-3 font-serif text-4xl leading-[1.05] tracking-[-0.035em] sm:text-5xl">
                                {poster.title}
                            </h1>
                            {poster.description && (
                                <p className="mt-6 max-w-md text-sm leading-7 text-ink/65">
                                    {poster.description}
                                </p>
                            )}

                            {(poster.tags.length > 0 ||
                                poster.tools.length > 0) && (
                                <dl className="mt-8 grid gap-6 border-t border-ink/10 pt-6">
                                    {poster.tags.length > 0 && (
                                        <div>
                                            <dt className="text-[10px] tracking-[0.14em] text-ink/40 uppercase">
                                                Tags
                                            </dt>
                                            <dd className="mt-2 flex flex-wrap gap-2">
                                                {poster.tags.map((tag) => (
                                                    <span
                                                        key={tag.slug}
                                                        className="rounded-full bg-sage px-3 py-1.5 text-xs"
                                                    >
                                                        {tag.name}
                                                    </span>
                                                ))}
                                            </dd>
                                        </div>
                                    )}
                                    {poster.tools.length > 0 && (
                                        <div>
                                            <dt className="text-[10px] tracking-[0.14em] text-ink/40 uppercase">
                                                Tools
                                            </dt>
                                            <dd className="mt-2 text-sm text-ink/65">
                                                {poster.tools
                                                    .map((tool) => tool.name)
                                                    .join(', ')}
                                            </dd>
                                        </div>
                                    )}
                                    {poster.made_at && (
                                        <div>
                                            <dt className="text-[10px] tracking-[0.14em] text-ink/40 uppercase">
                                                Made
                                            </dt>
                                            <dd className="mt-2 text-sm text-ink/65">
                                                {poster.made_at}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            )}

                            <button
                                type="button"
                                onClick={copyLink}
                                className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg border border-ink/15 px-5 text-sm transition hover:border-ink/40"
                            >
                                {copied ? (
                                    <Check aria-hidden="true" size={15} />
                                ) : (
                                    <Copy aria-hidden="true" size={15} />
                                )}
                                {copied ? 'Link copied' : 'Copy link'}
                            </button>
                        </motion.aside>
                    </section>
                </main>

                <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
                    <DialogContent className="h-[calc(100%-2rem)] max-h-[900px] max-w-[calc(100%-2rem)] overflow-hidden border-ink/10 bg-canvas p-0 sm:max-w-6xl">
                        <DialogTitle className="sr-only">
                            {poster.title} lightbox
                        </DialogTitle>
                        {poster.display_url && (
                            <div className="flex h-full items-center justify-center overflow-auto p-12">
                                <img
                                    src={poster.display_url}
                                    alt={`${poster.title} poster`}
                                    draggable={false}
                                    className="max-h-full max-w-full object-contain transition-transform"
                                    style={{
                                        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                                        cursor: zoom > 1 ? 'grab' : 'default',
                                    }}
                                    onWheel={(event) => {
                                        event.preventDefault();
                                        setZoom((value) => {
                                            const next = Math.max(
                                                1,
                                                Math.min(
                                                    3,
                                                    value +
                                                        (event.deltaY < 0
                                                            ? 0.25
                                                            : -0.25),
                                                ),
                                            );
                                            if (next === 1) {
                                                setPan({ x: 0, y: 0 });
                                            }
                                            return next;
                                        });
                                    }}
                                    onPointerDown={(event) => {
                                        if (zoom <= 1) return;
                                        dragOrigin.current = {
                                            x: event.clientX,
                                            y: event.clientY,
                                        };
                                        panOrigin.current = pan;
                                        event.currentTarget.setPointerCapture(
                                            event.pointerId,
                                        );
                                    }}
                                    onPointerMove={(event) => {
                                        if (!dragOrigin.current) return;
                                        setPan({
                                            x:
                                                panOrigin.current.x +
                                                event.clientX -
                                                dragOrigin.current.x,
                                            y:
                                                panOrigin.current.y +
                                                event.clientY -
                                                dragOrigin.current.y,
                                        });
                                    }}
                                    onPointerUp={() => {
                                        dragOrigin.current = null;
                                    }}
                                />
                            </div>
                        )}
                        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-ink/10 bg-canvas p-1 shadow-sm">
                            <button
                                type="button"
                                onClick={() => {
                                    setZoom((value) => {
                                        const next = Math.max(1, value - 0.25);
                                        if (next === 1) setPan({ x: 0, y: 0 });
                                        return next;
                                    });
                                }}
                                aria-label="Zoom out"
                                className="flex size-9 items-center justify-center rounded-full hover:bg-sage"
                            >
                                <Minus size={15} />
                            </button>
                            <span className="min-w-14 text-center text-xs tabular-nums">
                                {Math.round(zoom * 100)}%
                            </span>
                            <button
                                type="button"
                                onClick={() =>
                                    setZoom((value) =>
                                        Math.min(3, value + 0.25),
                                    )
                                }
                                aria-label="Zoom in"
                                className="flex size-9 items-center justify-center rounded-full hover:bg-sage"
                            >
                                <Plus size={15} />
                            </button>
                        </div>
                        <DialogClose className="top-3 right-3 z-10 flex size-10 items-center justify-center rounded-full bg-canvas text-ink shadow-sm">
                            <X size={16} />
                            <span className="sr-only">Close poster</span>
                        </DialogClose>
                    </DialogContent>
                </Dialog>
            </>
        </MotionConfig>
    );
}
