import {useCallback, useRef} from "react";
import Swiper from "swiper";
import "swiper/css";

// 자동 넘김을 처음부터 다시 건다
// Swiper 14 의 autoplay.start() 는 paused 를 되돌리지 않는다. 멈춘 채(마우스 올림, 넘어가는 중) 끝난 자동 넘김을 그대로 다시 걸면 다음 마우스 올림에 멈추지 않는다
const restartSwiperAutoplay = (swiper) => {
    swiper.autoplay.paused = false;
    swiper.autoplay.start();
};

/*
 * Swiper 슬라이더를 요소에 건다. 돌려준 containerRef 를 슬라이더 요소(swiper 클래스를 주고 swiper-wrapper 를 감싼 요소)에 붙인다
 * 요소가 그려지면 만들고 빠지면 없앤다 (ref 콜백)
 *   데이터를 받은 뒤 슬라이더 요소를 슬라이드(swiper-slide)와 함께 그리는 화면은 setTimeout 으로 늦추거나 document.querySelector 로 찾지 않아도 된다
 *   요소를 먼저 그리고 슬라이드를 나중에 채우거나 슬라이드 수가 바뀌는 화면은 설정에 observer: true 를 준다 (없으면 처음 잰 슬라이드 수로 남는다)
 *   loop 는 켜지 않는다. Swiper 가 React 가 그린 슬라이드 요소를 앞뒤로 옮겨서 React 가 아는 순서와 달라진다. 마지막 슬라이드 뒤에는 autoplay 가 첫 슬라이드로 돌아간다
 * Swiper 는 npm 패키지(swiper)를 쓰고 기본 css(swiper/css)는 여기서 넣는다. 레이아웃에 스크립트를 넣지 않는다
 *   autoplay, pagination, navigation 은 모듈이라 설정의 modules 에 넣고(swiper/modules), 모듈 css(swiper/css/pagination 등)는 쓰는 컴포넌트에서 import 한다
 * autoplay 를 켠 슬라이더는 Swiper 14 autoplay 가 멈춘 채 남는 세 경우에 자동 넘김을 다시 건다 (세 번째인 탭 숨김은 아래 restartStuckAutoplay 주석)
 *   슬라이드 수가 바뀔 때: 슬라이드가 한 장이면 넘길 곳이 없어 자동 넘김 타이머가 다시 걸리지 않고, 나중에 슬라이드가 늘어도 그대로 멈춰있다
 *   손으로 조금 밀다 제자리에서 뗄 때(5px 남짓): 다음 슬라이드 타이머를 지운 뒤 넘김 애니메이션이 없어 다시 걸리지 않는다
 *     넘어가는 중이면 Swiper 가 넘김이 끝날 때 다시 걸고, 마우스를 올려두면 멈추는 슬라이더(pauseOnMouseEnter)는 마우스가 나갈 때 Swiper 가 다시 건다
 *     직접 넘기면 멈추는 슬라이더(disableOnInteraction: true)는 이미 멈춘 것이라 다시 걸지 않는다
 * configFactory: 요소를 받아 Swiper 설정을 돌려주는 함수. null 을 돌려주면 만들지 않는다
 *   처음 그릴 때의 함수를 계속 쓰므로, 설정 안에서는 상태 setter 처럼 바뀌지 않는 값만 쓴다
 *   페이지네이션, 이전, 다음 버튼은 받은 요소 안에서 찾아 넘긴다 (element.querySelector). 문자열 selector 는 화면의 다른 슬라이더 것까지 잡을 수 있다
 * restartAutoplay: 자동 넘김을 처음부터 다시 건다 (시트, 패널을 다시 열 때 등). 멈춰있던 자동 넘김도 다시 건다
 */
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
        // Autoplay 모듈을 넣지 않은 슬라이더는 swiper.autoplay 가 없다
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
            // 손을 뗀 뒤 넘어가는 애니메이션이 시작됐는지는 다음 프레임에 본다
            requestAnimationFrame(() => {
                if (swiper.destroyed || swiper.animating || !isAutoplayRunning()) return;
                restartSwiperAutoplay(swiper);
            });
        });

        // 마지막 슬라이드로 넘어가는 사이(speed) 탭을 숨기면(다른 탭, 다른 앱, 화면 잠금) 자동 넘김이 멈춘 채 남는다
        //   Swiper 14 는 loop 가 아닐 때 마지막 슬라이드에서 남은 시간이 0 아래면 다시 걸지 않는데, 숨길 때 남은 시간을 앞 슬라이드 기준으로 재서 0 아래가 된다
        //   넘김이 끝난 뒤와 탭이 다시 보일 때 Swiper 가 다시 걸었는지 보고, 그대로 멈춰있으면 다시 건다
        //   마우스를 올려두면 멈추는 슬라이더 위에 마우스가 있거나 손가락으로 누르고 있으면 멈춘 것이 맞으므로 두고, 숨긴 동안에는 Swiper 가 멈춘 것이 맞으므로 두고, 보일 때 본다
        const restartStuckAutoplay = () => {
            if (swiper.destroyed || document.visibilityState !== 'visible' || swiper.animating) return;
            if (!isAutoplayRunning() || !swiper.autoplay.paused || swiper.touchEventsData.isTouched) return;
            if (swiper.params.autoplay.pauseOnMouseEnter && swiper.el.matches(':hover')) return;
            restartSwiperAutoplay(swiper);
        };
        // Swiper 가 먼저 다시 걸어보게 다음 프레임에 본다 (Swiper 의 넘김 끝, 탭 보임 처리가 이 처리보다 늦게 돌 수 있다)
        const restartStuckAutoplayNextFrame = () => requestAnimationFrame(restartStuckAutoplay);
        swiper.on('transitionEnd', restartStuckAutoplayNextFrame);
        document.addEventListener('visibilitychange', restartStuckAutoplayNextFrame);
        swiper.on('destroy', () => document.removeEventListener('visibilitychange', restartStuckAutoplayNextFrame));

        swiperRef.current = swiper;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const restartAutoplay = useCallback(() => {
        restartSwiperAutoplay(swiperRef.current);
    }, []);

    return {containerRef, swiperRef, restartAutoplay};
}

