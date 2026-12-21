'use client';

import Link from "next/link";
import {Autoplay} from "swiper/modules";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import useSwiper from "@/hooks/useSwiper";

const cardClassName = 'relative flex h-[140px] flex-col overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-brand-primary)] p-[16px] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-background-secondary)] dark:shadow-none';

const plainTextClassName = 'text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]';
const photoTextClassName = 'text-[color:var(--prot-color-text-inverse)]';

const plainLabelClassName = `bg-[rgba(0,0,0,0.08)] dark:bg-[var(--prot-dark-surface-elevated)] ${plainTextClassName}`;
const photoLabelClassName = `bg-[rgba(0,0,0,0.08)] ${photoTextClassName}`;

const plainPeriodClassName = `${plainTextClassName} dark:opacity-80`;

const AUTOPLAY_DELAY = 4000;

function NewsBannerCard({banner, indicators}) {
    const hasImg = banner.imgUrl !== null;

    return (
        <Link href={banner.href} draggable={false} className={cardClassName}>
            {hasImg && (
                <>
                    <Img className="absolute inset-0 size-full object-cover" src={banner.imgUrl} alt="" draggable={false}/>
                    <span className="absolute inset-0 bg-[rgba(0,0,0,0.4)]"/>
                </>
            )}
            <div className="relative flex min-h-0 flex-1 flex-col">
                <span className={`-mt-[6px] self-start rounded-[var(--prot-shared-cornerradius-6,6px)] pt-[1px] pr-[3.31px] pb-[0.33px] pl-[7.3px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${hasImg ? photoLabelClassName : plainLabelClassName}`}>{banner.label}</span>
                <p className={`mt-[1.67px] line-clamp-2 font-extrabold whitespace-pre-line text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${hasImg ? photoTextClassName : plainTextClassName}`}>{banner.title}</p>
                {banner.period !== null && (
                    <p className={`mt-auto truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${hasImg ? photoTextClassName : plainPeriodClassName}`}>{banner.period}</p>
                )}
            </div>
            {indicators && (
                <div className="absolute bottom-[8px] left-1/2 flex -translate-x-1/2 gap-[2px]">
                    {indicators.map((isCurrent, index) => (
                        <span key={index} className={`h-[2px] w-[20px] rounded-[4px] dark:bg-[var(--prot-dark-text-secondary)] ${isCurrent ? 'bg-[var(--prot-color-supporting-d4d4d4)]' : 'bg-[var(--prot-color-supporting-efefef)]'}`}/>
                    ))}
                </div>
            )}
        </Link>
    );
}

export function NewsBannerSlider({banners, className, showIndicators}) {
    const {containerRef} = useSwiper(() => ({
        modules: [Autoplay],
        autoplay: {
            delay: AUTOPLAY_DELAY,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },
        watchOverflow: true,
        observer: true,
        observeParents: true,
    }));

    const hasIndicators = showIndicators && banners.length > 1;

    return (
        <div className={`isolate ${className}`}>
            <div ref={containerRef} className="swiper -my-[3px] py-[3px]!">
                <div className="swiper-wrapper">
                    {banners.map((banner, bannerIndex) => (
                        <div key={banner.id} className="swiper-slide px-[20px]">
                            <NewsBannerCard banner={banner} indicators={hasIndicators ? banners.map((_, index) => index === bannerIndex) : null}/>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function NewsBannerSkeleton({className}) {
    return (
        <div aria-busy="true" className={`mx-[20px] ${className}`}>
            <Skeleton className="h-[140px] rounded-[var(--prot-shared-cornerradius-18,18px)]"/>
        </div>
    );
}
