'use client';

import {useEffect, useId, useLayoutEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import Img from "@/components/Img";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";

/*
 * 앱 화면의 고르는 칸 (브라우저 기본 select 대신 쓴다). 칸을 누르면 아래에서 목록 시트가 올라온다
 * 펼친 목록은 Figma 에 시안이 없어 트레이너앱 소속 센터 시트의 고른 행 모양(옅은 붉은 바탕)을 바탕으로 그린다 (사용자 지시 12-10, 시안 확인 후 '시안대로 진행')
 *   아이폰(휠), 안드로이드(목록 창)의 기기 고르는 창이 서로 달라서, 두 기기 모두 같은 모양으로 보이게 한다
 * 항목을 누르면 바로 고르고 닫힌다 (저장 버튼 없음). 열 때 고른 항목이 목록 가운데에 오게 스크롤한다 (시각 288개 같은 긴 목록)
 * 시트 틀은 다른 시트와 같은 BottomSheet 라 딤을 누르거나 끌어내리거나 손잡이, 기기 뒤로가기로 닫힌다
 * 바텀시트 안 칸에서도 열리므로, 바깥 시트의 움직임(translate)에 갇히지 않게 목록 시트는 레이아웃의 AppSelectLayer 에 그린다 (createPortal)
 *   AppSelectLayer 는 화면 바로 뒤, 공용 알림(DialogHost)과 세션 만료, 네트워크 오류 모달 앞에 둔다. 그래서 목록 시트는 바깥 시트보다 위, 공용 모달보다 아래에 뜬다
 */

// 목록 시트를 그리는 자리. 앱 레이아웃(회원앱, 트레이너앱)에서 화면(children) 바로 뒤에 둔다. 앱 틀(AppFrame) 안이라 그 글꼴과 폭(--app-max-width)을 같이 쓴다
export function AppSelectLayer() {
    return <div data-app-select-layer=""/>;
}

const panelClassName = 'rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-surface-default)] pt-[29px] pb-[calc(24px+env(safe-area-inset-bottom))] drop-shadow-[0px_-10px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

const titleClassName = 'px-[22px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 항목 다섯 줄(52px, 간격 4px)이 보이고 여섯째 줄 윗부분이 조금 보이는 높이(시안 값)라 바깥 시트가 위로 조금 남는다. 넘치면 목록 안에서 스크롤한다
const listClassName = 'relative mt-[14px] flex max-h-[286px] flex-col gap-[4px] overflow-y-auto overscroll-contain px-[22px] scrollbar-hidden';

const optionClassName = 'flex h-[52px] w-full flex-none cursor-pointer items-center gap-[12px] rounded-[14px] px-[16px] text-left font-semibold text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)]';

const selectedOptionClassName = 'bg-[var(--prot-color-surface-brand-subtle-alpha-53)] text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]';

const otherOptionClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// id: 칸 버튼 id, title: 칸 이름 (목록 시트 제목이고 칸 버튼 이름 앞에 붙는다)
// value: 고른 값, options: [{value, label}] (value 는 비교만 하므로 숫자, null 도 된다), onChange(value): 다른 값을 고를 때
// isDisabled: 누를 수 없음, className: 칸 모양, children: 칸 안에 보일 내용 (고른 값 글자와 화살표)
export default function AppSelect({id, title, value, options, onChange, isDisabled = false, className = '', children}) {
    const titleId = useId();
    const buttonRef = useRef(null);
    const listRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const [hasOpened, setHasOpened] = useState(false);
    const [portalTarget, setPortalTarget] = useState(null);

    const selectedOption = options.find(option => option.value === value);

    // 목록 시트를 그릴 자리 (AppSelectLayer). 앱 레이아웃 밖에서 쓰면 body 에 그린다
    useEffect(() => {
        setPortalTarget(document.querySelector('[data-app-select-layer]') ?? document.body);
    }, []);

    // 고른 항목이 목록 가운데에 오게 연다
    useLayoutEffect(() => {
        if (!isOpen) return;
        const list = listRef.current;
        const selectedElement = list.querySelector('[aria-selected="true"]');
        list.scrollTop = selectedElement === null ? 0 : selectedElement.offsetTop - (list.clientHeight - selectedElement.offsetHeight) / 2;
    }, [isOpen]);

    const open = () => {
        setHasOpened(true);
        setIsOpen(true);
    };

    const close = () => setIsOpen(false);

    const choose = option => {
        if (option.value !== value) onChange(option.value);
        close();
    };

    return (
        <>
            <button
                ref={buttonRef}
                id={id}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                aria-label={selectedOption === undefined ? title : `${title} ${selectedOption.label}`}
                disabled={isDisabled}
                onClick={open}
                className={`cursor-pointer disabled:cursor-default ${className}`}
            >
                {children}
            </button>

            {portalTarget !== null && createPortal(
                <BottomSheet isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={panelClassName}>
                    <SheetHandle onClose={close}/>
                    <h2 id={titleId} className={titleClassName}>{title}</h2>
                    <div ref={listRef} role="listbox" aria-labelledby={titleId} className={listClassName}>
                        {/* 시트는 닫혀 있어도 그려져 있어서, 목록은 처음 열 때부터 그린다 */}
                        {hasOpened && options.map(option => {
                            const isSelected = option.value === value;

                            return (
                                <button key={String(option.value)} type="button" role="option" aria-selected={isSelected} onClick={() => choose(option)} className={`${optionClassName} ${isSelected ? selectedOptionClassName : otherOptionClassName}`}>
                                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                                    {isSelected && (
                                        <span className="flex size-[22px] flex-none items-center justify-center rounded-full bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                            <Img className="size-[14px]" src="/images/app-common/icon_option_check.svg" width={14} height={14} alt=""/>
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </BottomSheet>,
                portalTarget,
            )}
        </>
    );
}
