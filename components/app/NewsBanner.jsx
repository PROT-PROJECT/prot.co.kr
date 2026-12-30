'use client';

import Link from "next/link";
import {Autoplay} from "swiper/modules";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import useSwiper from "@/hooks/useSwiper";

// 소식 화면의 배너. Figma PROT / Card (Kind=Content 26) 인스턴스 (전체 31:50733, 이벤트 31:47896)
// 다크 시안은 배경이 어둡고 글자가 회색이며 그림자가 없다
// 제목은 API 값이라 두 줄까지 보이고 넘치면 말줄임한다. 기간은 카드 아래에 붙인다 (Figma 카드 높이 고정)
// 배너 아래 막대는 Figma 가 배너 넘김 표시로 그린 것이다 (5장 중 3번째 모습). 회원앱은 배너 수만큼 그리고 지금 카드 막대를 진하게 둔다 (13 프론트 연동 7)
// 트레이너앱 헬스장 소식(1:9207) 시안에는 이 막대가 없다 (showIndicators)
// 막대는 Figma 대로 배너 아래 끝 4px 위에 두면 배너 끝에 붙어보여서 8px 위에 둔다 (사용자 지시 12-01)
// Figma 레이블 안의 빈 11px 프레임(80:4391)은 그림이 없어서 넣지 않는다
// Figma 에 없어 정한 것 (사용자 지시 11-26, 정해야할것 확정된 것 연동-33 일부)
//   글에 첨부 이미지가 있으면 첫 장을 카드 배경으로 깔고, 글자가 보이게 어두운 오버레이를 덮는다. 없으면 Figma 대로 빨간 카드다
//   카드를 누르면 그 글의 게시글 상세로 간다
//   레이블은 공지 종류 값(EVENT, NOTICE)을 그대로 쓴다. Figma 에는 이벤트 배너('EVENT')만 있다

const cardClassName = 'relative flex h-[140px] flex-col overflow-clip rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-brand-primary)] p-[16px] shadow-[0px_1px_2px_0px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-background-secondary)] dark:shadow-none';

// 글자색. 사진 카드는 다크에서도 어두운 오버레이 위라 흰 글자로 둔다
const plainTextClassName = 'text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]';
const photoTextClassName = 'text-[color:var(--prot-color-text-inverse)]';

const plainLabelClassName = `bg-[rgba(0,0,0,0.08)] dark:bg-[var(--prot-dark-surface-elevated)] ${plainTextClassName}`;
const photoLabelClassName = `bg-[rgba(0,0,0,0.08)] ${photoTextClassName}`;

const plainPeriodClassName = `${plainTextClassName} dark:opacity-80`;

// 배너 자동 넘김 간격(ms). 레이블, 두 줄 제목, 기간을 읽을 시간을 두어 사진 자동 넘김(3초)보다 길게 둔다
const AUTOPLAY_DELAY = 4000;

// 배너 카드 하나. banner: {href, label, title, period, imgUrl}. title 의 줄바꿈(\n)은 Figma 문구 그대로 줄을 바꾼다. period 가 null 이면 기간 줄을 그리지 않는다
// imgUrl: 배경으로 깔 첨부 이미지 첫 장 주소 (없으면 null). API 의 외부 주소(S3)라 Img 에 크기를 주지 않아 일반 img 로 그린다 (next.config 에 외부 이미지 설정이 없다)
// indicators: 넘김 막대마다 지금 카드인지 [false, true, ...]. 없으면 막대를 그리지 않는다
export function NewsBannerCard({banner, indicators = null}) {
    const hasImg = banner.imgUrl !== null;

    return (
        // 끌어 넘길 때 PC 브라우저가 링크를 끌어 옮기지 않게 막는다
        <Link href={banner.href} draggable={false} className={cardClassName}>
            {hasImg && (
                <>
                    <Img className="absolute inset-0 size-full object-cover" src={banner.imgUrl} alt="" draggable={false}/>
                    <span className="absolute inset-0 bg-[rgba(0,0,0,0.4)]"/>
                </>
            )}
            {/* 배경 사진과 오버레이 위에 그린다 */}
            <div className="relative flex min-h-0 flex-1 flex-col">
                {/* Figma 레이블은 좌우 여백이 다른데(왼쪽 7.3px, 오른쪽 3.31px) 글자가 치우쳐 보여 같게 둔다 (사용자 지시 12-22) */}
                {/* Figma 는 제목 상자가 레이블과 4.33px 겹쳐 레이블과 제목 글자가 붙어 보여서, 제목 자리는 그대로 두고 레이블만 6px 위로 올린다 (사용자 지시 11-26) */}
                <span className={`-mt-[6px] self-start rounded-[var(--prot-shared-cornerradius-6,6px)] pt-[1px] px-[6px] pb-[0.33px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${hasImg ? photoLabelClassName : plainLabelClassName}`}>{banner.label}</span>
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

// 배너 여러 장. Swiper 로 옆으로 밀어 한 장씩 넘긴다 (사용자 지시 11-26. 휴대폰은 손가락으로 밀고 PC 는 마우스로 끌어 넘긴다)
// 넘김 막대는 카드마다 그리고 그 카드 자리를 진하게 둔다. 배너가 한 장이면 넘길 것이 없어 막대를 그리지 않고 끌어도 움직이지 않는다 (watchOverflow)
// 카드를 끌어 넘기고 놓으면 Swiper 가 그 클릭을 막아서(preventClicks) 게시글로 가지 않는다. 카드를 누르는 슬라이더라 loop 를 켜지 않는다
// 배너는 4초마다 다음 장으로 자동으로 넘어가고, 마지막 장 다음은 첫 장으로 돌아간다 (사용자 지시 11-26)
//   직접 넘긴 뒤에도 자동 넘김을 이어간다. PC 에서 마우스를 배너 위에 올려두면 자동 넘김을 잠시 멈춘다
// banners: [{id, href, label, title, period, imgUrl}], className: 배너 위 간격, showIndicators: 넘김 막대를 그릴지 (회원앱 시안에만 있다)
// 가로로 자르는 영역이 카드 그림자를 자르지 않게 위아래 3px 를 넓히고 같은 만큼 바깥 여백을 줄인다
//   swiper/css 의 .swiper{padding:0} 이 레이어 밖이라 Tailwind 유틸리티(@layer utilities)를 이겨서, 안쪽 여백은 중요 표시(!)로 둔다
// .swiper(z-index 1)가 하단 탭바(z-index 없는 fixed)보다 위로 올라오지 않게 감싼 요소에서 쌓임 맥락을 끊는다 (isolate)
export function NewsBannerSlider({banners, className, showIndicators}) {
    const {containerRef} = useSwiper(() => ({
        modules: [Autoplay],
        autoplay: {
            delay: AUTOPLAY_DELAY,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },
        watchOverflow: true,
        // 다시 받은 배너 수가 바뀌면(대표가 배너를 켜고 끔) 슬라이드를 다시 잰다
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

// 배너를 받기 전 자리. 카드와 같은 크기, 모서리의 상자 한 장
export function NewsBannerSkeleton({className}) {
    return (
        <div aria-busy="true" className={`mx-[20px] ${className}`}>
            <Skeleton className="h-[140px] rounded-[var(--prot-shared-cornerradius-18,18px)]"/>
        </div>
    );
}
