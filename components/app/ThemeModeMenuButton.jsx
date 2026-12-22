'use client';

import {useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import MenuRowContent from "@/components/app/MenuRowContent";
import SheetHandle from "@/components/app/SheetHandle";
import {menuRowClassName} from "@/components/app/commonClassNames";
import {THEME_MODE_OPTIONS} from "@/lib/util/constants";
import useThemeMode from "@/hooks/useThemeMode";

// 회원앱 마이(1:5194), 트레이너앱 마이(1:8441) 의 화면 모드 행과 모드를 고르는 바텀시트. Figma 에 없는 메뉴라 사용자 지시(12-01)로 알림 설정 아래에 더했다
// 기본은 기기 설정이다. 행을 누르면 바로 그 모드로 바뀌고(앱은 상태바 아이콘 색도) 시트가 닫힌다. 고른 모드는 이 기기에 남는다 (lib/util/themeMode.js)
// 메뉴 행의 보조 문구로 지금 모드를 보인다. 서버에서 그린 첫 화면은 기기 설정으로 그리고 브라우저에서 고른 모드로 다시 그린다 (useThemeMode)
// 시트 모양은 Figma 에 없어 헬스장변경 시트(1:5503)의 바탕, 손잡이, 제목 줄과 소속센터 시트(1:8968)의 고른 행, 고르지 않은 행 모양을 따른다

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const optionClassName = 'flex h-[54px] w-full cursor-pointer items-center gap-[12px] rounded-[18px] border px-[16px] text-left';

const selectedOptionClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-brand-subtle-alpha-53)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]';

const otherOptionClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

// isOpen: 열림 여부, onClose: 닫기 (손잡이, 딤, 끌어내리기, 기기 뒤로가기), themeMode: 지금 모드, onSelect: 행을 눌렀을 때 (고른 모드를 넘긴다)
function ThemeModeSheet({isOpen, onClose, themeMode, onSelect}) {
    const titleId = useId();

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[0px_-8px_30px_0px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <SheetHandle onClose={onClose}/>

            <div className="px-[20px] pt-[40px]">
                <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>화면 모드</h2>
                <p className={`mt-[4px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>기기 설정을 고르면 휴대폰에서 정한 라이트, 다크 모드를 따라요.</p>
            </div>

            <div role="radiogroup" aria-labelledby={titleId} className="mx-[20px] mt-[16px] flex flex-col gap-[8px]">
                {THEME_MODE_OPTIONS.map(option => {
                    const isSelected = option.value === themeMode;

                    return (
                        <button key={option.value} type="button" role="radio" aria-checked={isSelected} onClick={() => onSelect(option.value)} className={`${optionClassName} ${isSelected ? selectedOptionClassName : otherOptionClassName}`}>
                            {isSelected ? (
                                <span className="relative size-[20px] flex-none rounded-full border-[1.5px] border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]">
                                    <span className="absolute top-1/2 left-1/2 size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                                </span>
                            ) : (
                                <span className="size-[20px] flex-none rounded-full border-[1.5px] border-[#8a8a8a] dark:border-[#777]"/>
                            )}
                            <span className={`min-w-0 flex-1 text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)] ${isSelected ? `font-extrabold ${primaryTextClassName}` : `font-semibold ${secondaryTextClassName}`}`}>{option.label}</span>
                        </button>
                    );
                })}
            </div>
        </BottomSheet>
    );
}

export default function ThemeModeMenuButton() {
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const {themeMode, changeThemeMode} = useThemeMode();
    const themeModeLabel = THEME_MODE_OPTIONS.find(option => option.value === themeMode).label;

    const closeSheet = () => setIsSheetOpen(false);

    const selectThemeMode = (nextThemeMode) => {
        changeThemeMode(nextThemeMode);
        closeSheet();
    };

    return (
        <>
            <button type="button" onClick={() => setIsSheetOpen(true)} aria-haspopup="dialog" className={menuRowClassName}>
                <MenuRowContent label="화면 모드" detail={themeModeLabel}/>
            </button>
            <ThemeModeSheet isOpen={isSheetOpen} onClose={closeSheet} themeMode={themeMode} onSelect={selectThemeMode}/>
        </>
    );
}
