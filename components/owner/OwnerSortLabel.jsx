'use client';

import {useEffect, useRef, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import {borderColorClassName, brandTextClassName, labelSmallClassName, primaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";


// 정렬 버튼과 메뉴 (Figma 13 정렬 메뉴, 16 담당 회원 정렬)
// options: [{value, label, text}]. value 가 '' 인 첫 항목이 기본(서버에 보내지 않는다), text 는 버튼 글자(없으면 label)
// options 가 없으면 고를 수 있는 정렬이 없는 목록이라 누를 수 없는 표시만 둔다
// triggerClassName: 버튼 모양을 통째로 바꿀 때
export const getSortParam = (options, value) => (value && options.some(option => option.value === value) ? value : undefined);

export default function OwnerSortLabel({options, value = '', onChange, shapeClassName = 'h-[36px] gap-[12px] rounded-[var(--prot-shared-cornerradius-10,10px)] border px-[14.5px]', triggerClassName, children}) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    useDismissOnOutside(isOpen, () => setIsOpen(false), wrapperRef, buttonRef);

    // Esc 는 메뉴만 닫는다. 뒤의 옆 창도 document 에서 Esc 를 듣고 있어 그 앞에서 전파를 막는다. Tab 으로 벗어나도 닫는다
    useEffect(() => {
        if (!isOpen) return;
        const wrapper = wrapperRef.current;
        const closeByKey = event => {
            if (event.key !== 'Escape' && event.key !== 'Tab') return;
            if (event.key === 'Escape') event.stopPropagation();
            buttonRef.current.focus();
            setIsOpen(false);
        };
        wrapper.addEventListener('keydown', closeByKey);
        return () => wrapper.removeEventListener('keydown', closeByKey);
    }, [isOpen]);

    const boxClassName = `flex items-center justify-center font-semibold whitespace-nowrap ${shapeClassName} ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;
    const icon = <ThemeImg className="size-[14px] flex-none" src="/images/owner-common/icon_sort.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>;

    if (!options) return <span className={`flex-none ${boxClassName}`}>{icon}{children}</span>;

    const selected = options.find(option => option.value === value) ?? options[0];

    const select = nextValue => {
        buttonRef.current.focus();
        setIsOpen(false);
        onChange(nextValue);
    };

    return (
        <div ref={wrapperRef} className="relative flex-none">
            <button ref={buttonRef} type="button" aria-haspopup="menu" aria-expanded={isOpen} onClick={() => { buttonRef.current.focus(); setIsOpen(!isOpen); }} className={triggerClassName ?? `cursor-pointer ${boxClassName}`}>
                {!triggerClassName && icon}
                {selected.text ?? selected.label}
                {triggerClassName && <span aria-hidden="true">▾</span>}
            </button>

            {isOpen && (
                <div role="menu" aria-label="정렬" className={`absolute top-[calc(100%+4px)] right-0 z-20 w-[164px] rounded-[12px] border py-[6px] shadow-lg ${borderColorClassName} ${surfaceClassName}`}>
                    {options.map(option => (
                        <button key={option.value} type="button" role="menuitemradio" aria-checked={option === selected} onClick={() => select(option.value)} className={`flex h-[40px] w-full cursor-pointer items-center justify-between px-[16px] font-semibold whitespace-nowrap ${labelSmallClassName} ${option === selected ? brandTextClassName : primaryTextClassName}`}>
                            {option.label}
                            {option === selected && <span aria-hidden="true">✓</span>}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
