'use client';

import {useLayoutEffect, useRef, useState} from "react";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";

// 트레이너 프로필의 소개 문단. Figma 는 3줄 아래에 더보기가 있다 (펼친 시안은 없다)
// 3줄까지만 보이고 더보기를 누르면 전체를 보여준다. 3줄 안에 다 들어가는 글이면 더보기를 숨긴다

// 접었을 때 보이는 줄 수 (line-clamp-3)
const CLAMPED_LINE_COUNT = 3;

// 더보기 줄. 받기 전 자리도 같은 여백을 쓴다
const moreRowClassName = 'mt-[4px] flex items-center gap-[4px] px-[4px] pt-[4px] pb-[1.14px]';

export default function TrainerIntro({text, textClassName, moreClassName}) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isClamped, setIsClamped] = useState(true);
    const textRef = useRef(null);

    // 글꼴이 늦게 들어오거나(font-display: swap) 화면 폭이 바뀌면 줄 수가 달라지므로 그때마다 다시 잰다
    useLayoutEffect(() => {
        const textElement = textRef.current;
        const measure = () => setIsClamped(textElement.scrollHeight > textElement.clientHeight);
        measure();
        document.fonts.ready.then(measure);
        const resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(textElement);

        return () => resizeObserver.disconnect();
    }, [text]);

    return (
        <>
            <p ref={textRef} className={`select-text ${textClassName} ${isExpanded ? '' : 'line-clamp-3'}`}>{text}</p>
            {(isExpanded || isClamped) && (
                <button type="button" aria-expanded={isExpanded} onClick={() => setIsExpanded(!isExpanded)} className={`relative ${moreRowClassName} cursor-pointer touch-target`}>
                    <span className={moreClassName}>{isExpanded ? '간략히' : '더보기'}</span>
                    <Img className={`flex-none ${isExpanded ? 'rotate-180' : ''}`} src="/images/user-trainer-profile/icon_caret_down.svg" width={8} height={6} alt=""/>
                </button>
            )}
        </>
    );
}

// 소개를 받기 전 자리. Figma 예시처럼 3줄로 접히고 더보기가 있는 모양으로 그린다 (글은 14px 글자에 줄 20px, 마지막 줄은 짧게)
// 더보기 줄은 글자(37px), 간격(4px), 화살표(8px) 폭의 상자 하나로 그린다
// textClassName: 소개 문단과 같은 여백 (TrainerIntro 에 넘기는 값)
export function TrainerIntroSkeleton({textClassName}) {
    return (
        <>
            <div className={textClassName}>
                {Array.from({length: CLAMPED_LINE_COUNT}, (_, index) => (
                    <div key={index} className="py-[3px]">
                        <Skeleton className={`h-[14px] rounded-[4px] ${index === CLAMPED_LINE_COUNT - 1 ? 'w-[60%]' : 'w-full'}`}/>
                    </div>
                ))}
            </div>
            <div className={moreRowClassName}>
                <div className="py-[3px]">
                    <Skeleton className="h-[14px] w-[49px] rounded-[4px]"/>
                </div>
            </div>
        </>
    );
}
