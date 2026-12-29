import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import { Head, Link, usePage } from '@inertiajs/react';
import { MotionConfig, motion } from 'motion/react';
import { dashboard, login } from '@/routes';
import { profile as creatorProfile } from '@/routes/creator';
import HeroParticles from '@/components/hero-particles';
import PublicPosterGallery from '@/components/organisms/public-poster-gallery';
import PublicThemeToggle from '@/components/public-theme-toggle';

function LogoMark() {
    return (
        <img
            src="/images/zanja-gallery-logo.png"
            alt=""
            aria-hidden="true"
            className="size-8 rounded-full object-cover"
        />
    );
}

type PublicPoster = {
    id: number;
    number: number;
    title: string;
    slug: string;
    display_url: string | null;
    width: number;
    height: number;
    category: { name: string; slug: string } | null;
    tags: Array<{ name: string; slug: string }>;
};

type Props = {
    posters: {
        data: PublicPoster[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
        from: number | null;
        to: number | null;
        last_page: number;
    };
    categories: Array<{ name: string; slug: string }>;
    tags: Array<{ name: string; slug: string }>;
    creatorProfileAvailable: boolean;
    filters: {
        q: string;
        category: string;
        tags: string[];
    };
};

export default function Welcome({
    posters,
    categories,
    tags,
    creatorProfileAvailable,
    filters,
}: Props) {
    const { auth } = usePage().props;

    return (
        <MotionConfig reducedMotion="user">
            <>
                <Head title="A considered collection of posters" />
                <main className="min-h-screen overflow-hidden bg-canvas text-ink">
                    <motion.header
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55 }}
                        className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-y-4 px-6 py-6 sm:flex-nowrap sm:px-10 lg:px-14"
                    >
                        <Link
                            href="/"
                            viewTransition
                            aria-label="Zanja Gallery home"
                            className="flex items-center gap-3"
                        >
                            <LogoMark />
                            <span className="text-sm font-semibold tracking-[-0.02em]">
                                Zanja Gallery
                            </span>
                        </Link>

                        <nav
                            aria-label="Primary navigation"
                            className="flex w-full items-center justify-end gap-3 text-xs font-medium tracking-[0.12em] text-ink/60 uppercase sm:w-auto sm:gap-5"
                        >
                            <a
                                href="#collection"
                                className="hidden transition-colors hover:text-ink sm:inline"
                            >
                                Collection
                            </a>
                            <a
                                href="#about"
                                className="hidden transition-colors hover:text-ink sm:inline"
                            >
                                About
                            </a>
                            {creatorProfileAvailable && (
                                <Link
                                    href={creatorProfile()}
                                    viewTransition
                                    className="transition-colors hover:text-ink"
                                >
                                    Creator
                                </Link>
                            )}
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    viewTransition
                                    className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-ink transition-colors hover:border-ink/50"
                                >
                                    Archive
                                    <ArrowUpRight
                                        aria-hidden="true"
                                        size={13}
                                    />
                                </Link>
                            ) : (
                                <Link
                                    href={login()}
                                    viewTransition
                                    className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-ink transition-colors hover:border-ink/50"
                                >
                                    Admin login
                                    <LockKeyhole aria-hidden="true" size={12} />
                                </Link>
                            )}
                            <PublicThemeToggle />
                        </nav>
                    </motion.header>

                    <motion.section
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65, delay: 0.08 }}
                        className="relative isolate mx-auto w-full max-w-[920px] px-6 pt-16 text-center sm:pt-24 lg:pt-28"
                    >
                        <HeroParticles />
                        <div className="relative z-10 flex flex-col items-center">
                            <p className="text-[11px] font-medium tracking-[0.22em] text-ink/60 uppercase">
                                A personal archive of visual work
                            </p>
                            <h1 className="mt-6 max-w-3xl font-serif text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.98] tracking-[-0.045em]">
                                Posters made to be{' '}
                                <em className="bg-sage px-2 font-serif text-olive not-italic">
                                    remembered.
                                </em>
                            </h1>
                            <p className="mt-7 max-w-[510px] text-[15px] leading-7 text-ink/65 sm:text-base">
                                An evolving collection of printed gestures,
                                quiet experiments, and visual stories made over
                                time.
                            </p>
                            <a
                                href="#collection"
                                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-7 py-3.5 text-sm font-medium text-button-ink shadow-[0_2px_8px_rgba(28,28,26,0.04)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
                            >
                                Explore the collection
                                <ArrowUpRight aria-hidden="true" size={16} />
                            </a>
                        </div>
                    </motion.section>

                    <div className="mt-20 sm:mt-28 lg:mt-32">
                        <PublicPosterGallery
                            posters={posters}
                            categories={categories}
                            tags={tags}
                            filters={filters}
                        />
                    </div>

                    <motion.section
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6 }}
                        id="about"
                        className="border-t border-ink/10 bg-sage/45 px-6 py-16 sm:px-10 sm:py-20 lg:px-14"
                    >
                        <div className="mx-auto grid max-w-[1120px] gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
                            <div>
                                <p className="text-[11px] font-medium tracking-[0.2em] text-ink/60 uppercase">
                                    The archive
                                </p>
                                <p className="mt-5 max-w-[620px] font-serif text-2xl leading-tight tracking-[-0.025em] text-ink sm:text-3xl">
                                    Not everything needs to be loud to leave an
                                    impression.
                                </p>
                            </div>
                            <p className="max-w-[280px] text-sm leading-6 text-ink/60">
                                Selected work across identity, editorial,
                                culture, and the spaces between.
                            </p>
                        </div>
                    </motion.section>

                    <footer className="mx-auto flex max-w-[1440px] flex-col gap-3 px-6 py-7 text-[11px] tracking-[0.1em] text-ink/50 uppercase sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-14">
                        <span>© {new Date().getFullYear()} Zanja Gallery</span>
                        <span>Collected with intention</span>
                    </footer>
                </main>
            </>
        </MotionConfig>
    );
}
