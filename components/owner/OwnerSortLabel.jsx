'use client';

import {useRef, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import {borderColorClassName, brandTextClassName, labelSmallClassName, primaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";


// 정렬 버튼과 메뉴 (Figma 13 정렬 메뉴). options 의 첫 번째가 지금 정렬이다. 서버에 다른 정렬이 없어 나머지는 비활성이다
export default function OwnerSortLabel({options, shapeClassName = 'h-[36px] gap-[12px] rounded-[var(--prot-shared-cornerradius-10,10px)] border px-[14.5px]', children}) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    useDismissOnOutside(isOpen, () => setIsOpen(false), wrapperRef, buttonRef);

    return (
        <div ref={wrapperRef} className="relative flex-none">
            <button ref={buttonRef} type="button" aria-haspopup="menu" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className={`flex cursor-pointer items-center justify-center font-semibold whitespace-nowrap ${shapeClassName} ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}>
                <ThemeImg className="size-[14px] flex-none" src="/images/owner-common/icon_sort.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
                {children}
            </button>

            {isOpen && (
                <div role="menu" aria-label="정렬" className={`absolute top-[calc(100%+4px)] right-0 z-20 w-[164px] rounded-[12px] border py-[6px] shadow-lg ${borderColorClassName} ${surfaceClassName}`}>
                    {options.map((label, index) => (
                        <button key={label} type="button" role="menuitemradio" aria-checked={index === 0} disabled={index !== 0} onClick={() => setIsOpen(false)} className={`flex h-[40px] w-full cursor-pointer items-center justify-between px-[16px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName} ${index === 0 ? brandTextClassName : primaryTextClassName}`}>
                            {label}
                            {index === 0 && <span aria-hidden="true">✓</span>}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
