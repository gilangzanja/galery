import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import { MotionConfig, motion } from 'motion/react';
import { home } from '@/routes';
import { profile as creatorProfile } from '@/routes/creator';
import PublicThemeToggle from '@/components/public-theme-toggle';

type Props = {
    profile: {
        name: string;
        headline: string | null;
        bio: string | null;
        avatar_url: string | null;
        links: Array<{ label: string; url: string }>;
    };
};

export default function CreatorProfile({ profile }: Props) {
    return (
        <MotionConfig reducedMotion="user">
            <>
                <Head title={`${profile.name} — Creator`} />
                <main className="min-h-screen bg-canvas text-ink">
                    <motion.header
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mx-auto flex max-w-[1120px] items-center justify-between px-6 py-6 sm:px-10"
                    >
                        <Link
                            href={home()}
                            viewTransition
                            className="inline-flex items-center gap-2 text-xs tracking-[0.12em] text-ink/60 uppercase transition-colors hover:text-ink"
                        >
                            <ArrowLeft aria-hidden="true" size={14} />
                            Collection
                        </Link>
                        <PublicThemeToggle />
                    </motion.header>

                    <section className="mx-auto grid max-w-[1120px] gap-10 px-6 py-16 sm:px-10 sm:py-24 md:grid-cols-[minmax(0,1fr)_280px] md:items-start">
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.6 }}
                            className="max-w-2xl"
                        >
                            <p className="text-[11px] font-medium tracking-[0.2em] text-ink/55 uppercase">
                                The maker
                            </p>
                            <h1 className="mt-5 font-serif text-5xl leading-[0.98] tracking-[-0.045em] sm:text-7xl">
                                {profile.name}
                            </h1>
                            {profile.headline && (
                                <p className="mt-6 font-serif text-2xl leading-tight text-olive sm:text-3xl">
                                    {profile.headline}
                                </p>
                            )}
                            {profile.bio && (
                                <p className="mt-8 max-w-xl text-base leading-8 whitespace-pre-line text-ink/65">
                                    {profile.bio}
                                </p>
                            )}
                        </motion.div>

                        <motion.aside
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className="grid gap-6 md:pt-1"
                        >
                            {profile.avatar_url && (
                                <img
                                    src={profile.avatar_url}
                                    alt={profile.name}
                                    className="aspect-[4/5] w-full bg-sage object-cover"
                                />
                            )}
                            {profile.links.length > 0 && (
                                <nav
                                    aria-label="Creator social links"
                                    className="border-t border-ink/15"
                                >
                                    {profile.links.map((link) => (
                                        <a
                                            key={link.label}
                                            href={link.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center justify-between border-b border-ink/15 py-4 text-sm transition-colors hover:text-olive"
                                        >
                                            {link.label}
                                            <ArrowUpRight
                                                aria-hidden="true"
                                                size={15}
                                            />
                                        </a>
                                    ))}
                                </nav>
                            )}
                        </motion.aside>
                    </section>

                    <footer className="border-t border-ink/10 px-6 py-6 text-center text-[11px] tracking-[0.1em] text-ink/45 uppercase">
                        <Link
                            href={creatorProfile()}
                            className="transition-colors hover:text-ink"
                        >
                            Zanja Gallery· Creator profile
                        </Link>
                    </footer>
                </main>
            </>
        </MotionConfig>
    );
}
