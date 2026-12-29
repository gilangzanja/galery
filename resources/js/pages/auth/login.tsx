import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { ArrowRight, LockKeyhole } from 'lucide-react';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Log in" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            <div className="grid gap-2">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-medium text-ink/75"
                                >
                                    Email address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="email@example.com"
                                    className="h-11 rounded-lg border-ink/12 bg-canvas/70 text-sm text-ink placeholder:text-ink/35 focus-visible:border-olive/50 focus-visible:ring-olive/15"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label
                                        htmlFor="password"
                                        className="text-xs font-medium text-ink/75"
                                    >
                                        Password
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-xs text-olive hover:text-ink"
                                            tabIndex={5}
                                        >
                                            Forgot your password?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                    className="h-11 rounded-lg border-ink/12 bg-canvas/70 text-sm text-ink placeholder:text-ink/35 focus-visible:border-olive/50 focus-visible:ring-olive/15"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                    className="border-ink/25 data-[state=checked]:border-ink data-[state=checked]:bg-ink"
                                />
                                <Label
                                    htmlFor="remember"
                                    className="text-xs text-ink/65"
                                >
                                    Keep me signed in
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-2 h-11 w-full rounded-lg bg-ink text-white shadow-[0_8px_24px_rgba(28,28,26,0.12)] transition hover:-translate-y-px hover:bg-button-ink"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing ? (
                                    <Spinner />
                                ) : (
                                    <LockKeyhole aria-hidden="true" size={15} />
                                )}
                                <span>
                                    {processing
                                        ? 'Signing in...'
                                        : 'Enter archive'}
                                </span>
                                {!processing && (
                                    <ArrowRight
                                        aria-hidden="true"
                                        size={15}
                                        className="ml-auto"
                                    />
                                )}
                            </Button>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div
                    role="status"
                    className="mt-5 rounded-lg border border-olive/20 bg-sage/60 px-4 py-3 text-center text-xs font-medium text-olive"
                >
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Welcome back.',
    description: 'Sign in to curate, publish, and manage the poster archive.',
};
