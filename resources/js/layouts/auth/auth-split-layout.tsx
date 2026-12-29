import { Link, usePage } from "@inertiajs/react";
import { home } from "@/routes";
import type { AuthLayoutProps } from "@/types";

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="grid min-h-svh bg-canvas text-ink lg:grid-cols-[minmax(360px,0.92fr)_minmax(420px,1.08fr)]">
            <aside className="relative hidden overflow-hidden border-r border-ink/10 lg:flex">
                <img
                    src="https://images.unsplash.com/photo-1561214115-f2f134cc4912?auto=format&fit=crop&w=1500&q=88"
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0 bg-ink/55" />

                <Link
                    href={home()}
                    className="absolute top-8 left-10 z-20 inline-flex items-center gap-3 text-white"
                >
                    <img
                        src="/images/zanja-gallery-logo.png"
                        alt=""
                        aria-hidden="true"
                        className="size-9 rounded-full object-cover"
                    />
                    <span className="text-sm font-medium tracking-[-0.02em]">
                        {name || "Poster Gallery"}
                    </span>
                </Link>

                <div className="relative z-10 mt-auto p-10 text-white">
                    <p className="text-[10px] font-medium tracking-[0.2em] text-white/70 uppercase">
                        Private archive
                    </p>
                    <p className="mt-4 max-w-md font-serif text-4xl leading-[1.02] tracking-[-0.035em] xl:text-5xl">
                        A considered space for visual work.
                    </p>
                </div>
            </aside>

            <main className="flex min-h-svh items-center justify-center px-5 py-8 sm:px-8">
                <div className="w-full max-w-[430px]">
                    <Link
                        href={home()}
                        className="mb-10 flex items-center gap-3 lg:hidden"
                    >
                        <img
                            src="/images/zanja-gallery-logo.png"
                            alt=""
                            aria-hidden="true"
                            className="size-9 rounded-full object-cover"
                        />
                        <span className="text-sm font-medium tracking-[-0.02em]">
                            Zanja Gallery
                        </span>
                    </Link>

                    <div className="space-y-3">
                        <p className="text-[10px] font-medium tracking-[0.18em] text-ink/50 uppercase">
                            Admin access
                        </p>
                        <h1 className="font-serif text-4xl leading-none tracking-[-0.035em] sm:text-5xl">
                            {title}
                        </h1>
                        <p className="max-w-sm text-sm leading-6 text-ink/60">
                            {description}
                        </p>
                    </div>

                    <div className="mt-8 rounded-[14px] border border-ink/10 bg-white/55 p-5 shadow-[0_18px_50px_rgba(28,28,26,0.06)] backdrop-blur-sm sm:p-7">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}
