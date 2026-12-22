'use client';

import {useEffect} from "react";
import {Autoplay} from "swiper/modules";
import Img from "@/components/Img";
import useSwiper from "@/hooks/useSwiper";

// 사진 자동 넘김 간격(ms). 사진 위 글자가 이름, 센터명, 순서 뱃지처럼 짧아서 Swiper 기본값 3초로 둔다
const AUTOPLAY_DELAY = 3000;

// 사진을 옆으로 밀어 한 장씩 넘기는 Swiper 와 그 위 오버레이. 센터 사진 카드(CenterPhotoCard)와 트레이너 사진 카드(TrainerPhotoCard)가 같이 쓴다
// 감싼 카드(position 이 있는 요소)를 꽉 채운다. 휴대폰은 손가락으로 밀고 PC 는 마우스로 끌어 넘긴다 (Swiper 가 둘 다 받아서 useDragScroll 을 붙이지 않는다)
// 오버레이는 아래쪽 어두운 그라데이션이고, 그 안에 감싼 카드가 넘긴 글자, 뱃지(children)를 그린다. 오버레이 위를 끌어도 사진이 넘어가도록 누르기를 받지 않는다
// .swiper(z-index 1)와 오버레이(z-index 2)가 카드 밖의 고정 요소(트레이너 프로필 하단 버튼 줄 등)보다 위로 올라오지 않게 여기서 쌓임 맥락을 끊는다 (isolate)
// 사진이 한 장이면 넘길 곳이 없어 끌어도 움직이지 않는다 (watchOverflow)
// 사진은 3초마다 다음 장으로 자동으로 넘어가고, 마지막 장 다음은 첫 장으로 돌아간다 (사용자 지시 11-26)
//   손가락이나 마우스로 직접 넘기면 보고 싶은 사진을 고르는 중이라 자동 넘김을 멈춘다. 시트, 패널을 다시 열면 첫 장부터 다시 자동으로 넘긴다
//   PC 에서 마우스를 사진 위에 올려두면 자동 넘김을 잠시 멈춘다
// 사진은 API 의 외부 주소(S3)라 Img 에 크기를 주지 않아 일반 img 로 그린다 (next.config 에 외부 이미지 설정이 없다)
// photos: [{key, url}], photoName: 사진 대체 글자 앞에 붙일 이름 ('{이름} 사진 1')
// isShown: 이 사진을 담은 시트, 패널이 열렸는지. 닫혀도 그려져있는 시트는 열릴 때마다 첫 장으로 되돌리고, 닫혀있는 동안은 자동 넘김을 멈춘다 (화면에 늘 보이면 주지 않는다)
// onPhotoIndexChange: 지금 보는 사진 순서(0 부터)를 받는 함수. 처음 그릴 때의 함수를 계속 쓰므로 상태 setter 처럼 바뀌지 않는 함수를 준다
// overlayClassName: 오버레이 안 배치 (flex, 안쪽 여백 등)
export default function PhotoSwiper({photos, photoName, isShown = true, onPhotoIndexChange, overlayClassName = '', children}) {
    const {containerRef, swiperRef, restartAutoplay} = useSwiper(() => ({
        modules: [Autoplay],
        autoplay: {
            delay: AUTOPLAY_DELAY,
            disableOnInteraction: true,
            pauseOnMouseEnter: true,
        },
        watchOverflow: true,
        // 대표 웹 미리보기는 설정 화면에서 사진을 더하면 슬라이드가 늘고, 트레이너앱 홈은 센터를 바꾸면 사진이 바뀌어서 바뀐 슬라이드를 다시 잰다
        // 다시 재는 동안 끌던 자리가 제자리로 튀지 않게 Swiper 의 grabCursor(끌 때 컨테이너 style 을 바꾼다) 대신 커서는 클래스로 준다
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

    // 열면 첫 장으로 되돌리고 자동 넘김을 처음부터 다시 건다 (직접 넘겨서 멈춘 자동 넘김도 다시 건다). 닫으면 자동 넘김을 멈춘다
    // Swiper 는 요소가 그려질 때(ref 콜백) 이 effect 보다 먼저 만들어진다. 사진이 없어 슬라이드가 없을 때도 만들어진다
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
