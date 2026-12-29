import { Form, Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Tags, Trash2 } from 'lucide-react';
import { dashboard } from '@/routes';
import { destroy, store, update } from '@/routes/dashboard/taxonomy';

type TaxonomyItem = {
    id: number;
    name: string;
    slug: string;
};

type Props = {
    categories: TaxonomyItem[];
    tags: TaxonomyItem[];
    tools: TaxonomyItem[];
};

const sections = [
    {
        type: 'categories',
        title: 'Categories',
        singular: 'category',
        description: 'Organize posters into broad subjects.',
    },
    {
        type: 'tags',
        title: 'Tags',
        singular: 'tag',
        description: 'Describe themes and recurring subjects.',
    },
    {
        type: 'tools',
        title: 'Tools',
        singular: 'tool',
        description: 'Record the tools used to create each work.',
    },
] as const;

export default function TaxonomyIndex({ categories, tags, tools }: Props) {
    const itemsByType = { categories, tags, tools };

    return (
        <>
            <Head title="Taxonomy" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <Link
                        href={dashboard()}
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft aria-hidden="true" size={15} />
                        Dashboard
                    </Link>
                    <div className="mt-6 flex items-start gap-3">
                        <span className="flex size-10 items-center justify-center rounded-lg border border-sidebar-border/70">
                            <Tags aria-hidden="true" size={18} />
                        </span>
                        <div>
                            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                                Archive settings
                            </p>
                            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                                Taxonomy
                            </h1>
                        </div>
                    </div>
                </div>

                <div className="grid gap-5 xl:grid-cols-3">
                    {sections.map((section) => (
                        <section
                            key={section.type}
                            aria-labelledby={`${section.type}-heading`}
                            className="min-w-0 rounded-xl border border-sidebar-border/70"
                        >
                            <div className="border-b border-sidebar-border/70 p-4">
                                <h2
                                    id={`${section.type}-heading`}
                                    className="font-medium"
                                >
                                    {section.title}
                                </h2>
                                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                    {section.description}
                                </p>
                            </div>

                            <Form
                                {...store.form({ type: section.type })}
                                className="grid gap-3 border-b border-sidebar-border/70 p-4"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            Name
                                            <input
                                                name="name"
                                                required
                                                maxLength={
                                                    section.type ===
                                                    'categories'
                                                        ? 120
                                                        : 80
                                                }
                                                placeholder={`New ${section.singular}`}
                                                className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus:border-ring"
                                            />
                                            {errors.name && (
                                                <span className="text-xs text-destructive">
                                                    {errors.name}
                                                </span>
                                            )}
                                        </label>
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            Slug
                                            <input
                                                name="slug"
                                                required
                                                maxLength={
                                                    section.type ===
                                                    'categories'
                                                        ? 140
                                                        : 100
                                                }
                                                placeholder="e.g. editorial"
                                                className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus:border-ring"
                                            />
                                            {errors.slug && (
                                                <span className="text-xs text-destructive">
                                                    {errors.slug}
                                                </span>
                                            )}
                                        </label>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"
                                        >
                                            {processing
                                                ? 'Adding...'
                                                : `Add ${section.singular}`}
                                        </button>
                                    </>
                                )}
                            </Form>

                            <ul className="divide-y divide-sidebar-border/70">
                                {itemsByType[section.type].length === 0 ? (
                                    <li className="p-5 text-center text-sm text-muted-foreground">
                                        No {section.title.toLowerCase()} yet.
                                    </li>
                                ) : (
                                    itemsByType[section.type].map((item) => (
                                        <li
                                            key={item.id}
                                            className="grid gap-3 p-4"
                                        >
                                            <Form
                                                {...update.form({
                                                    type: section.type,
                                                    item: item.id,
                                                })}
                                                className="grid gap-3"
                                            >
                                                {({ errors, processing }) => (
                                                    <>
                                                        <label className="grid gap-1.5 text-xs font-medium">
                                                            Name
                                                            <input
                                                                name="name"
                                                                required
                                                                defaultValue={
                                                                    item.name
                                                                }
                                                                maxLength={
                                                                    section.type ===
                                                                    'categories'
                                                                        ? 120
                                                                        : 80
                                                                }
                                                                className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus:border-ring"
                                                            />
                                                            {errors.name && (
                                                                <span className="text-xs text-destructive">
                                                                    {
                                                                        errors.name
                                                                    }
                                                                </span>
                                                            )}
                                                        </label>
                                                        <label className="grid gap-1.5 text-xs font-medium">
                                                            Slug
                                                            <input
                                                                name="slug"
                                                                required
                                                                defaultValue={
                                                                    item.slug
                                                                }
                                                                maxLength={
                                                                    section.type ===
                                                                    'categories'
                                                                        ? 140
                                                                        : 100
                                                                }
                                                                className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus:border-ring"
                                                            />
                                                            {errors.slug && (
                                                                <span className="text-xs text-destructive">
                                                                    {
                                                                        errors.slug
                                                                    }
                                                                </span>
                                                            )}
                                                        </label>
                                                        <div className="flex items-center justify-between gap-2">
                                                            <button
                                                                type="submit"
                                                                disabled={
                                                                    processing
                                                                }
                                                                className="h-9 rounded-lg border px-3 text-xs font-medium hover:bg-accent disabled:opacity-60"
                                                            >
                                                                {processing
                                                                    ? 'Saving...'
                                                                    : 'Save changes'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                aria-label={`Delete ${item.name}`}
                                                                onClick={() => {
                                                                    if (
                                                                        window.confirm(
                                                                            section.type ===
                                                                                'categories'
                                                                                ? `Delete "${item.name}"? Posters in this category will become uncategorized.`
                                                                                : `Delete "${item.name}"? This will remove it from associated posters.`,
                                                                        )
                                                                    ) {
                                                                        router.delete(
                                                                            destroy(
                                                                                {
                                                                                    type: section.type,
                                                                                    item: item.id,
                                                                                },
                                                                            )
                                                                                .url,
                                                                            {
                                                                                preserveScroll: true,
                                                                            },
                                                                        );
                                                                    }
                                                                }}
                                                                className="flex size-9 items-center justify-center rounded-lg border text-destructive hover:bg-destructive/10"
                                                            >
                                                                <Trash2
                                                                    aria-hidden="true"
                                                                    size={15}
                                                                />
                                                            </button>
                                                        </div>
                                                    </>
                                                )}
                                            </Form>
                                        </li>
                                    ))
                                )}
                            </ul>
                        </section>
                    ))}
                </div>
            </div>
        </>
    );
}
