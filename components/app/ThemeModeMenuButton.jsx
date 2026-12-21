'use client';

import {useId, useState} from "react";
import BottomSheet from "@/components/app/BottomSheet";
import MenuRowContent from "@/components/app/MenuRowContent";
import SheetHandle from "@/components/app/SheetHandle";
import {menuRowClassName} from "@/components/app/commonClassNames";
import {THEME_MODE_OPTIONS} from "@/lib/util/constants";
import useThemeMode from "@/hooks/useThemeMode";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const optionClassName = 'flex h-[54px] w-full cursor-pointer items-center gap-[12px] rounded-[18px] border px-[16px] text-left';

const selectedOptionClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-brand-subtle-alpha-53)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]';

const otherOptionClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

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
