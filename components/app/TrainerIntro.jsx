'use client';

import {useLayoutEffect, useRef, useState} from "react";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";

const CLAMPED_LINE_COUNT = 3;

const moreRowClassName = 'mt-[4px] flex items-center gap-[4px] px-[4px] pt-[4px] pb-[1.14px]';

export default function TrainerIntro({text, textClassName, moreClassName}) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isClamped, setIsClamped] = useState(true);
    const textRef = useRef(null);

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
            {!isExpanded && isClamped && (
                <button type="button" onClick={() => setIsExpanded(true)} className={`relative ${moreRowClassName} cursor-pointer touch-target`}>
                    <span className={moreClassName}>더보기</span>
                    <Img className="flex-none" src="/images/user-trainer-profile/icon_caret_down.svg" width={8} height={6} alt=""/>
                </button>
            )}
        </>
    );
}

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
