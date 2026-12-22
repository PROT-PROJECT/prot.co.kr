import NextImage from "next/image";

/**
 * <img> 호환 래퍼.
 * - width/height 또는 fill 지정 시: next/image로 WebP 최적화 + lazy loading 적용
 * - 둘 다 없으면: 기존 <img>로 폴백 (점진적 마이그레이션 안전성 확보)
 *
 * 사용 예:
 *   <Img src="/images/logo.png" width={179} height={80} alt="" />
 *   <Img src={item.img.url} fill sizes="300px" alt="" />
 *   <Img src={icon} alt="" />  // 폴백 = 기존 img
 */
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
        // 위에서 따로 받지 않은 속성(aria-hidden, draggable, title, data-* 등)도 <img> 로 그릴 때처럼 넘긴다. 빼면 오류 없이 사라진다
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
