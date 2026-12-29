import { Head, Link, router } from "@inertiajs/react";
import {
    Download,
    Eye,
    EyeOff,
    ImageIcon,
    Pencil,
    Plus,
    Search,
    Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { dashboard } from "@/routes";
import { create as createPoster } from "@/routes/dashboard/posters";
import { destroy, edit, master, visibility } from "@/routes/dashboard/posters";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

type DashboardPoster = {
    id: number;
    title: string;
    slug: string;
    display_url: string | null;
    width: number;
    height: number;
    is_public: boolean;
    published_at: string | null;
    updated_at: string | null;
    category: string | null;
};

type Props = {
    stats: {
        total: number;
        public: number;
        private: number;
    };
    posters: {
        data: DashboardPoster[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    filters: {
        q: string;
        status: string;
    };
};

export default function Dashboard({ stats, posters, filters }: Props) {
    const [query, setQuery] = useState(filters.q);
    const [status, setStatus] = useState(filters.status);
    const [posterToDelete, setPosterToDelete] =
        useState<DashboardPoster | null>(null);

    const statusOptions = useMemo(
        () => [
            { value: "all", label: "All" },
            { value: "public", label: "Public" },
            { value: "private", label: "Private" },
        ],
        [],
    );

    function applyFilters(nextQuery: string, nextStatus: string) {
        router.get(
            dashboard().url,
            {
                q: nextQuery || undefined,
                status: nextStatus === "all" ? undefined : nextStatus,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function deletePoster() {
        if (!posterToDelete) {
            return;
        }

        router.delete(destroy(posterToDelete.id).url, {
            preserveScroll: true,
        });
        setPosterToDelete(null);
    }

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                            Poster archive
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                            Dashboard
                        </h1>
                    </div>
                    <Link
                        href={createPoster().url}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
                    >
                        <Plus aria-hidden="true" size={15} />
                        Add poster
                    </Link>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                    {[
                        { label: "All works", value: stats.total },
                        { label: "Public", value: stats.public },
                        { label: "Private", value: stats.private },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-xl border border-sidebar-border/70 p-4"
                        >
                            <p className="text-sm text-muted-foreground">
                                {stat.label}
                            </p>
                            <p className="mt-2 text-3xl font-semibold tabular-nums">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-sidebar-border/70 p-3 sm:flex-row">
                    <label className="relative flex-1">
                        <span className="sr-only">Search posters</span>
                        <Search
                            aria-hidden="true"
                            size={15}
                            className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                applyFilters(event.target.value, status);
                            }}
                            placeholder="Search poster title or description"
                            className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                        />
                    </label>
                    <div className="flex rounded-lg border border-input p-1">
                        {statusOptions.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={status === option.value}
                                onClick={() => {
                                    setStatus(option.value);
                                    applyFilters(query, option.value);
                                }}
                                className={`h-8 rounded-md px-3 text-xs transition ${
                                    status === option.value
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-sidebar-border/70">
                    {posters.data.length > 0 ? (
                        <div className="divide-y divide-sidebar-border/70">
                            {posters.data.map((poster) => (
                                <article
                                    key={poster.id}
                                    className="grid gap-4 p-3 sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:items-center"
                                >
                                    <div className="flex aspect-[4/5] w-16 items-center justify-center overflow-hidden rounded-md bg-muted">
                                        {poster.display_url ? (
                                            <img
                                                src={poster.display_url}
                                                alt=""
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            <ImageIcon
                                                aria-hidden="true"
                                                size={18}
                                                className="text-muted-foreground"
                                            />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">
                                            {poster.title}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {poster.category ?? "Uncategorized"}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs ${
                                                poster.is_public
                                                    ? "bg-emerald-500/10 text-emerald-700"
                                                    : "bg-muted text-muted-foreground"
                                            }`}
                                        >
                                            {poster.is_public
                                                ? "Public"
                                                : "Private"}
                                        </span>
                                        <Link
                                            href={`/karya/${poster.slug}`}
                                            className="hidden h-8 items-center rounded-md border px-3 text-xs hover:bg-accent sm:inline-flex"
                                        >
                                            View
                                        </Link>
                                        <a
                                            href={master(poster.id).url}
                                            aria-label={`Download ${poster.title}`}
                                            className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs hover:bg-accent"
                                        >
                                            <Download
                                                aria-hidden="true"
                                                size={14}
                                            />
                                            Download
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.patch(
                                                    visibility(poster.id).url,
                                                    {
                                                        is_public:
                                                            !poster.is_public,
                                                    },
                                                    { preserveScroll: true },
                                                )
                                            }
                                            aria-label={
                                                poster.is_public
                                                    ? `Make ${poster.title} private`
                                                    : `Publish ${poster.title}`
                                            }
                                            className="flex size-8 items-center justify-center rounded-md border hover:bg-accent"
                                        >
                                            {poster.is_public ? (
                                                <EyeOff
                                                    aria-hidden="true"
                                                    size={14}
                                                />
                                            ) : (
                                                <Eye
                                                    aria-hidden="true"
                                                    size={14}
                                                />
                                            )}
                                        </button>
                                        <Link
                                            href={edit(poster.id).url}
                                            aria-label={`Edit ${poster.title}`}
                                            className="flex size-8 items-center justify-center rounded-md border hover:bg-accent"
                                        >
                                            <Pencil
                                                aria-hidden="true"
                                                size={14}
                                            />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPosterToDelete(poster)
                                            }
                                            aria-label={`Delete ${poster.title}`}
                                            className="flex size-8 items-center justify-center rounded-md border text-destructive hover:bg-destructive/10"
                                        >
                                            <Trash2
                                                aria-hidden="true"
                                                size={14}
                                            />
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="flex min-h-56 flex-col items-center justify-center text-center">
                            <ImageIcon
                                aria-hidden="true"
                                size={22}
                                className="text-muted-foreground"
                            />
                            <p className="mt-3 font-medium">No posters found</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Try another search or visibility filter.
                            </p>
                        </div>
                    )}
                </div>

                {posters.links.length > 3 && (
                    <nav
                        aria-label="Poster pagination"
                        className="flex flex-wrap justify-end gap-1"
                    >
                        {posters.links.map((link, index) => (
                            <Link
                                key={`${link.label}-${index}`}
                                href={link.url ?? "#"}
                                preserveState
                                preserveScroll
                                className={`min-w-9 rounded-md border px-3 py-2 text-center text-xs ${
                                    link.active
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "hover:bg-accent"
                                } ${link.url ? "" : "pointer-events-none opacity-40"}`}
                            >
                                {link.label
                                    .replace("&laquo;", "«")
                                    .replace("&raquo;", "»")}
                            </Link>
                        ))}
                    </nav>
                )}
            </div>
            <Dialog
                open={posterToDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPosterToDelete(null);
                    }
                }}
            >
                <DialogContent className="gap-6 p-6 sm:max-w-md">
                    <DialogHeader className="gap-4 text-left">
                        <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                            <Trash2 aria-hidden="true" size={18} />
                        </div>
                        <div className="space-y-2">
                            <DialogTitle>Delete poster?</DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete "
                                {posterToDelete?.title}"? This action cannot be
                                undone.
                            </DialogDescription>
                        </div>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPosterToDelete(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={deletePoster}
                        >
                            Delete poster
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: "Dashboard",
            href: dashboard(),
        },
    ],
};
