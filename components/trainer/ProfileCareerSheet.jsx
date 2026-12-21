'use client';

import {useEffect, useId, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {bodyClassName, saveButtonClassName, sheetDimClassName, sheetPanelClassName, tertiaryTextClassName} from "@/components/trainer/profileClassNames";

const CAREER_STEP = 1;
const MIN_CAREER = 1;
const MAX_CAREER = 50;

const getStartCareer = (career) => (career === null ? MIN_CAREER : Math.min(Math.max(career, MIN_CAREER), MAX_CAREER));

const stepButtonClassName = 'flex size-[44.002px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-13-80677604675293,13.807px)]';

export default function ProfileCareerSheet({career, isOpen, onClose, onSave}) {
    const [draftCareer, setDraftCareer] = useState(getStartCareer(career));
    const titleId = useId();
    const labelId = useId();

    useEffect(() => {
        if (isOpen) setDraftCareer(getStartCareer(career));
    }, [isOpen, career]);

    const decreaseCareer = () => setDraftCareer(Math.max(draftCareer - CAREER_STEP, MIN_CAREER));
    const increaseCareer = () => setDraftCareer(Math.min(draftCareer + CAREER_STEP, MAX_CAREER));

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName={sheetDimClassName} labelledBy={titleId} panelClassName={sheetPanelClassName}>
            <ProfileSheetHeader title="경력" titleId={titleId} description="트레이너로 활동한 총 경력을 입력하세요." onClose={onClose}/>

            <div className="px-[22px] pt-[19px]">
                <p id={labelId} className={`font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>총 경력</p>
                <div role="group" aria-labelledby={labelId} className="relative mt-[8px] flex h-[65.14px] items-center justify-between rounded-[var(--prot-shared-cornerradius-16-568130493164062,16.568px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pr-[13.19px] pl-[13.2px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                    <button type="button" onClick={decreaseCareer} disabled={draftCareer <= MIN_CAREER} aria-label="경력 줄이기" className={`${stepButtonClassName} border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                        <ThemeImg className="size-[20.006px] flex-none" src="/images/trainer-profile/icon_minus.svg" darkSrc="/images/trainer-profile/icon_minus_dark.svg" width={20} height={20} alt=""/>
                    </button>
                    <p aria-live="polite" className="pointer-events-none">
                        <span className={`absolute top-[calc(50%-0.29px)] right-[calc(50%-5px)] w-[40px] -translate-y-1/2 text-right font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{draftCareer}</span>
                        <span className={`absolute top-[calc(50%+2.28px)] left-[calc(50%+11px)] -translate-y-1/2 font-bold whitespace-pre ${bodyClassName} ${tertiaryTextClassName}`}>{' 년차'}</span>
                    </p>
                    <button type="button" onClick={increaseCareer} disabled={draftCareer >= MAX_CAREER} aria-label="경력 늘리기" className={`${stepButtonClassName} bg-[var(--prot-color-brand-primary)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)]`}>
                        <ThemeImg className="size-[20.006px] flex-none" src="/images/trainer-profile/icon_plus.svg" darkSrc="/images/trainer-profile/icon_plus_dark.svg" width={20} height={20} alt=""/>
                    </button>
                </div>
            </div>

            <div className="px-[22px] pt-[13px] pb-[22px]">
                <button type="button" onClick={() => onSave(draftCareer)} className={`w-full ${saveButtonClassName}`}>저장하기</button>
            </div>
        </BottomSheet>
    );
}
