'use client';

import {useEffect} from "react";
import {Autoplay} from "swiper/modules";
import Img from "@/components/Img";
import useSwiper from "@/hooks/useSwiper";

const AUTOPLAY_DELAY = 3000;

export default function PhotoSwiper({photos, photoName, isShown = true, onPhotoIndexChange, overlayClassName = '', children}) {
    const {containerRef, swiperRef, restartAutoplay} = useSwiper(() => ({
        modules: [Autoplay],
        autoplay: {
            delay: AUTOPLAY_DELAY,
            disableOnInteraction: true,
            pauseOnMouseEnter: true,
        },
        watchOverflow: true,
        observer: true,
        observeParents: true,
        on: {
            init(swiper) {
                onPhotoIndexChange(swiper.activeIndex);
            },
            slideChange(swiper) {
                onPhotoIndexChange(swiper.activeIndex);
            },
        },
    }));

    useEffect(() => {
        const swiper = swiperRef.current;
        if (isShown) {
            swiper.slideTo(0, 0);
            restartAutoplay();
        } else {
            swiper.autoplay.stop();
        }
    }, [isShown, swiperRef, restartAutoplay]);

    return (
        <div className="absolute inset-0 isolate">
            <div ref={containerRef} className={`swiper h-full ${photos.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}>
                <div className="swiper-wrapper">
                    {photos.map((photo, index) => (
                        <div key={photo.key} className="swiper-slide">
                            <Img className="size-full object-cover" src={photo.url} alt={`${photoName} 사진 ${index + 1}`} draggable={false}/>
                        </div>
                    ))}
                </div>
            </div>
            <div className={`pointer-events-none absolute inset-0 z-[2] bg-linear-to-b from-[rgba(0,0,0,0)] to-[rgba(0,0,0,0.65)] ${overlayClassName}`}>
                {children}
            </div>
        </div>
    );
}
