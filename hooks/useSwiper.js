import {useCallback, useRef} from "react";
import Swiper from "swiper";
import "swiper/css";

const restartSwiperAutoplay = (swiper) => {
    swiper.autoplay.paused = false;
    swiper.autoplay.start();
};

export default function useSwiper(configFactory) {
    const swiperRef = useRef(null);

    const containerRef = useCallback((element) => {
        if (swiperRef.current !== null) {
            swiperRef.current.destroy(true, true);
            swiperRef.current = null;
        }
        if (element === null) return;

        const config = configFactory(element);
        if (config === null) return;

        const swiper = new Swiper(element, config);
        const isAutoplayRunning = () => swiper.autoplay !== undefined && swiper.autoplay.running;

        swiper.on('slidesLengthChange', () => {
            if (!isAutoplayRunning() || swiper.autoplay.paused) return;
            restartSwiperAutoplay(swiper);
        });

        let isDragged = false;
        swiper.on('sliderFirstMove', () => {
            isDragged = true;
        });
        swiper.on('touchEnd', (_swiper, event) => {
            if (!isDragged) return;
            isDragged = false;
            if (!isAutoplayRunning()) return;
            if (event.pointerType === 'mouse' && swiper.params.autoplay.pauseOnMouseEnter) return;
            requestAnimationFrame(() => {
                if (swiper.destroyed || swiper.animating || !isAutoplayRunning()) return;
                restartSwiperAutoplay(swiper);
            });
        });

        const restartStuckAutoplay = () => {
            if (swiper.destroyed || document.visibilityState !== 'visible' || swiper.animating) return;
            if (!isAutoplayRunning() || !swiper.autoplay.paused || swiper.touchEventsData.isTouched) return;
            if (swiper.params.autoplay.pauseOnMouseEnter && swiper.el.matches(':hover')) return;
            restartSwiperAutoplay(swiper);
        };
        const restartStuckAutoplayNextFrame = () => requestAnimationFrame(restartStuckAutoplay);
        swiper.on('transitionEnd', restartStuckAutoplayNextFrame);
        document.addEventListener('visibilitychange', restartStuckAutoplayNextFrame);
        swiper.on('destroy', () => document.removeEventListener('visibilitychange', restartStuckAutoplayNextFrame));

        swiperRef.current = swiper;
    }, []);

    const restartAutoplay = useCallback(() => {
        restartSwiperAutoplay(swiperRef.current);
    }, []);

    return {containerRef, swiperRef, restartAutoplay};
}

