import NextImage from "next/image";

export default function Img({
                                src,
                                alt = "",
                                width,
                                height,
                                fill = false,
                                sizes,
                                className,
                                style,
                                priority = false,
                                loading,
                                quality,
                                unoptimized,
                                onClick,
                                onLoad,
                                onError,
                                ...rest
                            }) {
    if (!src) return null;

    const useNextImage = fill || (width && height);

    if (useNextImage) {
        const imageProps = {
            ...rest,
            src,
            alt,
            className,
            style,
            priority,
            quality,
            unoptimized,
            onClick,
            onLoad,
            onError,
        };

        if (loading && !priority) imageProps.loading = loading;
        if (sizes) imageProps.sizes = sizes;

        if (fill) {
            return <NextImage {...imageProps} fill />;
        }

        return <NextImage {...imageProps} width={Number(width)} height={Number(height)} />;
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            style={style}
            loading={loading}
            onClick={onClick}
            onLoad={onLoad}
            onError={onError}
            {...rest}
        />
    );
}
