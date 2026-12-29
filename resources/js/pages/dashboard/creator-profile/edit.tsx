import { ArrowLeft } from 'lucide-react';
import { Form, Head, Link } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { update } from '@/routes/dashboard/creator-profile';

type Props = {
    profile: {
        name: string;
        headline: string;
        bio: string;
        links: {
            instagram?: string | null;
            behance?: string | null;
            website?: string | null;
        };
    };
};

export default function EditCreatorProfile({ profile }: Props) {
    return (
        <>
            <Head title="Creator profile" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <Link
                        href={dashboard()}
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft aria-hidden="true" size={15} />
                        Dashboard
                    </Link>
                    <p className="mt-6 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                        Public information
                    </p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                        Creator profile
                    </h1>
                </div>

                <Form
                    {...update.form()}
                    className="grid max-w-3xl gap-5 rounded-xl border border-sidebar-border/70 p-4 sm:p-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <label className="grid gap-2 text-sm font-medium">
                                Name
                                <input
                                    name="name"
                                    required
                                    maxLength={120}
                                    defaultValue={profile.name}
                                    className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus:border-ring"
                                />
                                {errors.name && (
                                    <span className="text-xs text-destructive">
                                        {errors.name}
                                    </span>
                                )}
                            </label>
                            <label className="grid gap-2 text-sm font-medium">
                                Headline
                                <input
                                    name="headline"
                                    maxLength={160}
                                    defaultValue={profile.headline}
                                    placeholder="Poster designer"
                                    className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus:border-ring"
                                />
                                {errors.headline && (
                                    <span className="text-xs text-destructive">
                                        {errors.headline}
                                    </span>
                                )}
                            </label>
                            <label className="grid gap-2 text-sm font-medium">
                                Biography
                                <textarea
                                    name="bio"
                                    rows={6}
                                    defaultValue={profile.bio}
                                    className="resize-y rounded-lg border border-input bg-background px-3 py-3 font-normal outline-none focus:border-ring"
                                />
                                {errors.bio && (
                                    <span className="text-xs text-destructive">
                                        {errors.bio}
                                    </span>
                                )}
                            </label>

                            <fieldset className="grid gap-4 border-t border-sidebar-border/70 pt-5">
                                <legend className="px-1 text-sm font-medium">
                                    Social links
                                </legend>
                                {(
                                    [
                                        ['instagram', 'Instagram'],
                                        ['behance', 'Behance'],
                                        ['website', 'Website'],
                                    ] as const
                                ).map(([key, label]) => (
                                    <label
                                        key={key}
                                        className="grid gap-2 text-sm font-medium"
                                    >
                                        {label}
                                        <input
                                            type="url"
                                            name={`links[${key}]`}
                                            defaultValue={
                                                profile.links[key] ?? ''
                                            }
                                            placeholder="https://"
                                            className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus:border-ring"
                                        />
                                        {errors[`links.${key}`] && (
                                            <span className="text-xs text-destructive">
                                                {errors[`links.${key}`]}
                                            </span>
                                        )}
                                    </label>
                                ))}
                            </fieldset>

                            <div>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="h-11 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-60"
                                >
                                    {processing ? 'Saving...' : 'Save profile'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}
