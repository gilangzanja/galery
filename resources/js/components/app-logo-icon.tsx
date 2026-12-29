import type { ImgHTMLAttributes } from 'react';

type AppLogoIconProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt' | 'src'>;

export default function AppLogoIcon({
    className,
    ...props
}: AppLogoIconProps) {
    return (
        <img
            {...props}
            src="/images/zanja-gallery-logo.png"
            alt=""
            aria-hidden="true"
            className={`${className ?? ''} rounded-full object-cover`}
        />
    );
}
