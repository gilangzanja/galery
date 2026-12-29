import { ArrowLeft, ImagePlus } from 'lucide-react';
import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { update } from '@/routes/dashboard/posters';
import { dashboard } from '@/routes';

type Props = {
    poster: {
        id: number;
        title: string;
        slug: string;
        description: string | null;
        category_id: number | null;
        is_public: boolean;
        made_at: string | null;
        display_url: string | null;
        tag_ids: number[];
        tool_ids: number[];
    };
    categories: Array<{ id: number; name: string }>;
    tags: Array<{ id: number; name: string }>;
    tools: Array<{ id: number; name: string }>;
};

export default function EditPoster({ poster, categories, tags, tools }: Props) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(
        poster.display_url,
    );

    return (
        <>
            <Head title={`Edit ${poster.title}`} />
            <div className="mx-auto w-full max-w-5xl p-4 md:p-6">
                <Link
                    href={dashboard().url}
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft aria-hidden="true" size={15} />
                    Back to dashboard
                </Link>
                <h1 className="mt-6 text-3xl font-semibold tracking-tight">
                    Edit poster
                </h1>

                <Form
                    {...update.form(poster.id)}
                    resetOnSuccess
                    className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
                >
                    {({ processing, errors, progress }) => (
                        <>
                            <div className="grid gap-5">
                                <label className="grid gap-2 text-sm font-medium">
                                    Title
                                    <input
                                        name="title"
                                        required
                                        maxLength={160}
                                        defaultValue={poster.title}
                                        className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus:border-ring"
                                    />
                                    {errors.title && (
                                        <span className="text-xs text-destructive">
                                            {errors.title}
                                        </span>
                                    )}
                                </label>
                                <label className="grid gap-2 text-sm font-medium">
                                    Slug
                                    <input
                                        name="slug"
                                        required
                                        maxLength={180}
                                        defaultValue={poster.slug}
                                        className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus:border-ring"
                                    />
                                    {errors.slug && (
                                        <span className="text-xs text-destructive">
                                            {errors.slug}
                                        </span>
                                    )}
                                </label>
                                <label className="grid gap-2 text-sm font-medium">
                                    Category
                                    <select
                                        name="category_id"
                                        defaultValue={poster.category_id ?? ''}
                                        className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus:border-ring"
                                    >
                                        <option value="">Uncategorized</option>
                                        {categories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <fieldset className="grid gap-2">
                                    <legend className="text-sm font-medium">
                                        Tags
                                    </legend>
                                    <p className="text-xs text-muted-foreground">
                                        Select all tags that describe this
                                        poster.
                                    </p>
                                    <div className="grid max-h-40 gap-2 overflow-y-auto rounded-lg border border-input p-3 sm:grid-cols-2">
                                        {tags.length > 0 ? (
                                            tags.map((tag) => (
                                                <label
                                                    key={tag.id}
                                                    className="flex items-center gap-2 text-sm font-normal"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        name="tag_ids[]"
                                                        value={tag.id}
                                                        defaultChecked={poster.tag_ids.includes(
                                                            tag.id,
                                                        )}
                                                        className="size-4 accent-primary"
                                                    />
                                                    {tag.name}
                                                </label>
                                            ))
                                        ) : (
                                            <p className="text-xs text-muted-foreground sm:col-span-2">
                                                Add tags in Taxonomy first.
                                            </p>
                                        )}
                                    </div>
                                    {Object.entries(errors)
                                        .filter(([field]) =>
                                            field.startsWith('tag_ids.'),
                                        )
                                        .map(([field, message]) => (
                                            <p
                                                key={field}
                                                className="text-xs text-destructive"
                                            >
                                                {message}
                                            </p>
                                        ))}
                                </fieldset>
                                <fieldset className="grid gap-2">
                                    <legend className="text-sm font-medium">
                                        Tools
                                    </legend>
                                    <p className="text-xs text-muted-foreground">
                                        Select the tools used to create this
                                        poster.
                                    </p>
                                    <div className="grid max-h-40 gap-2 overflow-y-auto rounded-lg border border-input p-3 sm:grid-cols-2">
                                        {tools.length > 0 ? (
                                            tools.map((tool) => (
                                                <label
                                                    key={tool.id}
                                                    className="flex items-center gap-2 text-sm font-normal"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        name="tool_ids[]"
                                                        value={tool.id}
                                                        defaultChecked={poster.tool_ids.includes(
                                                            tool.id,
                                                        )}
                                                        className="size-4 accent-primary"
                                                    />
                                                    {tool.name}
                                                </label>
                                            ))
                                        ) : (
                                            <p className="text-xs text-muted-foreground sm:col-span-2">
                                                Add tools in Taxonomy first.
                                            </p>
                                        )}
                                    </div>
                                    {Object.entries(errors)
                                        .filter(([field]) =>
                                            field.startsWith('tool_ids.'),
                                        )
                                        .map(([field, message]) => (
                                            <p
                                                key={field}
                                                className="text-xs text-destructive"
                                            >
                                                {message}
                                            </p>
                                        ))}
                                </fieldset>
                                <label className="grid gap-2 text-sm font-medium">
                                    Description
                                    <textarea
                                        name="description"
                                        rows={6}
                                        defaultValue={poster.description ?? ''}
                                        className="resize-y rounded-lg border border-input bg-background px-3 py-3 font-normal outline-none focus:border-ring"
                                    />
                                </label>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <label className="grid gap-2 text-sm font-medium">
                                        Made date
                                        <input
                                            type="date"
                                            name="made_at"
                                            defaultValue={poster.made_at ?? ''}
                                            className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus:border-ring"
                                        />
                                    </label>
                                    <label className="flex h-11 items-center gap-3 self-end rounded-lg border border-input px-3 text-sm font-medium">
                                        <input
                                            type="checkbox"
                                            name="is_public"
                                            value="1"
                                            defaultChecked={poster.is_public}
                                        />
                                        Publish publicly
                                    </label>
                                </div>
                            </div>
                            <div className="grid content-start gap-4">
                                <label className="relative flex aspect-[3/4] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-sidebar-border bg-muted/40">
                                    {previewUrl ? (
                                        <img
                                            src={previewUrl}
                                            alt="Selected poster preview"
                                            className="size-full object-contain"
                                        />
                                    ) : (
                                        <span className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                                            <ImagePlus
                                                aria-hidden="true"
                                                size={24}
                                            />
                                            Replace image
                                        </span>
                                    )}
                                    <input
                                        type="file"
                                        name="image"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="absolute inset-0 cursor-pointer opacity-0"
                                        onChange={(event) => {
                                            const file =
                                                event.target.files?.[0];
                                            setPreviewUrl(
                                                file
                                                    ? URL.createObjectURL(file)
                                                    : poster.display_url,
                                            );
                                        }}
                                    />
                                </label>
                                {errors.image && (
                                    <p className="text-xs text-destructive">
                                        {errors.image}
                                    </p>
                                )}
                                {progress && (
                                    <progress
                                        value={progress.percentage}
                                        max="100"
                                        className="h-2 w-full"
                                    />
                                )}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="h-11 rounded-lg bg-primary text-sm font-medium text-primary-foreground disabled:opacity-60"
                                >
                                    {processing ? 'Saving...' : 'Save changes'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}
