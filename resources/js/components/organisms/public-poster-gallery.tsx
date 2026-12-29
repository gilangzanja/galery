import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { home } from '@/routes';
import { show as showPoster } from '@/routes/posters';

type PosterCard = {
    id: number;
    number: number;
    title: string;
    slug: string;
    category: string;
    image: string | null;
    width: number;
    height: number;
};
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

export default function PublicPosterGallery({
    posters,
    categories,
    tags,
    filters,
}: {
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
    filters: {
        q: string;
        category: string;
        tags: string[];
    };
}) {
    const posterCards: PosterCard[] = posters.data.map((poster) => ({
        id: poster.id,
        number: poster.number,
        title: poster.title,
        slug: poster.slug,
        category: poster.category?.name ?? 'Uncategorized',
        image: poster.display_url,
        width: poster.width,
        height: poster.height,
    }));
    const [query, setQuery] = useState(filters.q);
    const [category, setCategory] = useState(filters.category);
    const [activeTags, setActiveTags] = useState(filters.tags);
    const [loaded, setLoaded] = useState<number[]>([]);
    const categoryOptions = [{ slug: '', name: 'All' }, ...categories];

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            router.get(
                home().url,
                {
                    q: query || undefined,
                    category: category || undefined,
                    tags: activeTags.length > 0 ? activeTags : undefined,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    only: ['posters', 'filters'],
                },
            );
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [activeTags, category, query]);

    function toggleTag(tagSlug: string) {
        setActiveTags((current) =>
            current.includes(tagSlug)
                ? current.filter((item) => item !== tagSlug)
                : [...current, tagSlug],
        );
    }

    function clearFilters() {
        setQuery('');
        setCategory('');
        setActiveTags([]);
    }

    return (
        <section
            id="collection"
            className="border-t border-ink/10 px-5 py-16 sm:px-8 sm:py-20 lg:px-14"
        >
            <div className="mx-auto max-w-[1440px]">
                <div className="flex flex-col gap-8">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55 }}
                        className="flex items-end justify-between gap-6"
                    >
                        <div>
                            <p className="text-[11px] font-medium tracking-[0.2em] text-ink/55 uppercase">
                                Selected works
                            </p>
                            <h2 className="mt-3 font-serif text-4xl tracking-[-0.035em] sm:text-5xl">
                                The collection
                            </h2>
                        </div>
                        <p className="hidden text-xs tracking-[0.12em] text-ink/45 uppercase sm:block">
                            {posters.total.toString().padStart(2, '0')} works
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55 }}
                        className="flex flex-col gap-3 border-y border-ink/10 py-4"
                    >
                        <label className="relative block">
                            <span className="sr-only">Search posters</span>
                            <Search
                                aria-hidden="true"
                                size={16}
                                className="absolute top-1/2 left-4 -translate-y-1/2 text-ink/45"
                            />
                            <input
                                type="search"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder="Search by title or category"
                                className="h-12 w-full rounded-lg border border-ink/10 bg-canvas pr-11 pl-11 text-sm transition outline-none placeholder:text-ink/35 focus:border-olive/50 focus:ring-2 focus:ring-olive/10"
                            />
                            {query.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    aria-label="Clear search"
                                    className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-ink/50 transition hover:bg-sage hover:text-ink"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </label>

                        <div className="flex gap-2 overflow-x-auto pb-1">
                            <SlidersHorizontal
                                aria-hidden="true"
                                size={15}
                                className="mr-1 shrink-0 self-center text-ink/45"
                            />
                            {categoryOptions.map((item) => (
                                <button
                                    key={item.slug}
                                    type="button"
                                    onClick={() => setCategory(item.slug)}
                                    aria-pressed={category === item.slug}
                                    className={`h-9 shrink-0 rounded-full border px-4 text-xs transition ${
                                        category === item.slug
                                            ? 'border-ink bg-ink text-canvas'
                                            : 'border-ink/12 text-ink/65 hover:border-ink/35 hover:text-ink'
                                    }`}
                                >
                                    {item.name}
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {tags.map((tag) => (
                                <button
                                    key={tag.slug}
                                    type="button"
                                    onClick={() => toggleTag(tag.slug)}
                                    aria-pressed={activeTags.includes(tag.slug)}
                                    className={`h-8 shrink-0 rounded-full px-3 text-[11px] transition ${
                                        activeTags.includes(tag.slug)
                                            ? 'bg-sage text-ink'
                                            : 'bg-ink/[0.04] text-ink/55 hover:text-ink'
                                    }`}
                                >
                                    #{tag.name}
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {posterCards.length > 0 ? (
                        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {posterCards.map((poster, index) => (
                                <motion.article
                                    key={poster.id}
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{
                                        duration: 0.55,
                                        delay: (index % 4) * 0.07,
                                    }}
                                    className="min-w-0"
                                >
                                    <Link
                                        href={showPoster(poster.slug).url}
                                        viewTransition
                                        className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
                                        aria-label={`Open ${poster.title} poster`}
                                    >
                                        <div
                                            className="relative overflow-hidden rounded-[14px] bg-sage"
                                            style={{
                                                aspectRatio: `${poster.width}/${poster.height}`,
                                            }}
                                        >
                                            {!loaded.includes(poster.id) && (
                                                <div
                                                    aria-hidden="true"
                                                    className="absolute inset-0 animate-pulse bg-ink/[0.06]"
                                                />
                                            )}
                                            {poster.image ? (
                                                <img
                                                    src={poster.image}
                                                    alt={`${poster.title} — ${poster.category}`}
                                                    loading="lazy"
                                                    onLoad={() =>
                                                        setLoaded((current) =>
                                                            current.includes(
                                                                poster.id,
                                                            )
                                                                ? current
                                                                : [
                                                                      ...current,
                                                                      poster.id,
                                                                  ],
                                                        )
                                                    }
                                                    className={`size-full object-contain transition duration-700 group-hover:scale-[1.015] ${
                                                        loaded.includes(
                                                            poster.id,
                                                        )
                                                            ? 'opacity-100'
                                                            : 'opacity-0'
                                                    }`}
                                                />
                                            ) : (
                                                <span className="absolute inset-0 flex items-center justify-center text-xs text-ink/40">
                                                    Image unavailable
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-start justify-between gap-4 pt-3">
                                            <div>
                                                <h3 className="font-serif text-xl tracking-[-0.025em]">
                                                    {poster.title}
                                                </h3>
                                                <p className="mt-1 text-xs text-ink/50">
                                                    {poster.category}
                                                </p>
                                            </div>
                                            <span className="pt-1 text-[10px] tracking-[0.14em] text-ink/35 uppercase">
                                                {poster.number
                                                    .toString()
                                                    .padStart(2, '0')}
                                            </span>
                                        </div>
                                    </Link>
                                </motion.article>
                            ))}
                        </div>
                    ) : (
                        <div
                            role="status"
                            aria-live="polite"
                            className="flex min-h-72 flex-col items-center justify-center rounded-[14px] border border-ink/10 bg-sage/35 px-6 py-10 text-center"
                        >
                            <span className="mb-5 flex size-12 items-center justify-center rounded-full border border-ink/10 bg-canvas text-olive">
                                <SearchX aria-hidden="true" size={20} />
                            </span>
                            <p className="font-serif text-3xl tracking-[-0.025em]">
                                No works found
                            </p>
                            <p className="mt-3 max-w-sm text-sm leading-6 text-ink/65">
                                Try another title or remove one of the filters.
                            </p>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-6 inline-flex min-h-10 items-center justify-center rounded-lg bg-ink px-5 py-2.5 text-xs font-medium text-canvas transition-colors hover:bg-olive focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
                            >
                                Clear filters
                            </button>
                        </div>
                    )}

                    {posters.last_page > 1 && (
                        <motion.nav
                            initial={{ opacity: 0, y: 14 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.55 }}
                            aria-label="Collection pages"
                            className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-5"
                        >
                            <p className="text-xs text-ink/55">
                                Showing {posters.from}–{posters.to} of{' '}
                                {posters.total} works
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {posters.links.map((link, index) => {
                                    const label = link.label
                                        .replace('&laquo;', '«')
                                        .replace('&raquo;', '»');
                                    const classes = `min-w-9 rounded-md border px-3 py-2 text-center text-xs ${
                                        link.active
                                            ? 'border-ink bg-ink text-canvas'
                                            : 'border-ink/10 hover:bg-sage'
                                    } ${link.url ? '' : 'opacity-40'}`;

                                    return link.url ? (
                                        <Link
                                            key={`${link.label}-${index}`}
                                            href={link.url}
                                            viewTransition
                                            preserveState
                                            className={classes}
                                            aria-current={
                                                link.active ? 'page' : undefined
                                            }
                                        >
                                            {label}
                                        </Link>
                                    ) : (
                                        <span
                                            key={`${link.label}-${index}`}
                                            className={classes}
                                            aria-disabled="true"
                                        >
                                            {label}
                                        </span>
                                    );
                                })}
                            </div>
                        </motion.nav>
                    )}
                </div>
            </div>
        </section>
    );
}
