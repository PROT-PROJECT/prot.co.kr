'use client';

import {useEffect, useId, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {bodyClassName, saveButtonClassName, sheetDimClassName, sheetPanelClassName, tertiaryTextClassName} from "@/components/trainer/profileClassNames";

// 트레이너 프로필 편집의 경력 바텀시트. Figma 수정본 경력(1:8949), 다크(31:31221) 390x285.1 기준
// 수정본은 경력 입력 묶음 위 19px, 총 경력과 입력 카드 사이 8px, 저장하기 줄 위 13px, 아래 22px 다
// Figma 프로토타입: 프로필 편집의 경력 행이 띄운다. 화면 아래에 붙고(BOTTOM_CENTER) 아래에서 올라온다(MOVE_IN TOP, 0.3초, EASE_OUT)
// 딤은 검정 45% 다. 손잡이, 손잡이 둘레, X 가 닫는다(CLOSE). 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet)
// −, + 는 Figma 연결이 없지만 문구가 동작을 뜻해서 경력을 1년씩 줄이고 늘린다. 년차라 1년차보다 줄지 않는다 (Figma 에 한 번에 바뀌는 양과 최솟값이 없다)
// 저장하기는 Figma 연결이 없다. 고른 경력을 프로필 편집 경력 행에 반영하고 닫는다. 닫기로 닫으면 반영하지 않는다

const CAREER_STEP = 1;
// 백엔드 TrainerProfile::MIN_CAREER_YEARS, MAX_CAREER_YEARS
const MIN_CAREER = 1;
const MAX_CAREER = 50;

// 시트가 시작할 년차
const getStartCareer = (career) => (career === null ? MIN_CAREER : Math.min(Math.max(career, MIN_CAREER), MAX_CAREER));

// PROT / Icon Button (Kind=Icon Button 40, 41). 테두리 안쪽에 아이콘을 가운데 둔다
const stepButtonClassName = 'flex size-[44.002px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-13-80677604675293,13.807px)]';

// career: 지금 경력 행에 보이는 년차 (적지 않았으면 null. 시트는 가장 짧은 경력부터 보여 준다)
//   관리자가 넣은 경력 시작 연도로 범위(1 ~ 50년차) 밖이 된 경력은 시트에서 범위 안 값으로 시작해 고쳐 저장할 수 있게 한다 (그대로 저장하면 서버가 422 로 거절한다)
// isOpen: 열림 여부, onClose: 닫기, onSave: 저장하기 (고른 년차를 넘긴다)
export default function ProfileCareerSheet({career, isOpen, onClose, onSave}) {
    const [draftCareer, setDraftCareer] = useState(getStartCareer(career));
    const titleId = useId();
    const labelId = useId();

    // 열 때마다 지금 경력부터 보여 준다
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
                {/* PROT / Card (Kind=Content 104). 숫자 오른쪽 끝은 카드 가운데보다 5px 오른쪽, 년차는 11px 오른쪽에서 시작한다 */}
                <div role="group" aria-labelledby={labelId} className="relative mt-[8px] flex h-[65.14px] items-center justify-between rounded-[var(--prot-shared-cornerradius-16-568130493164062,16.568px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] pr-[13.19px] pl-[13.2px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
                    <button type="button" onClick={decreaseCareer} disabled={draftCareer <= MIN_CAREER} aria-label="경력 줄이기" className={`${stepButtonClassName} border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                        <ThemeImg className="size-[20.006px] flex-none" src="/images/trainer-profile/icon_minus.svg" darkSrc="/images/trainer-profile/icon_minus_dark.svg" width={20} height={20} alt=""/>
                    </button>
                    <p aria-live="polite" className="pointer-events-none">
                        <span className={`absolute top-[calc(50%-0.29px)] right-[calc(50%-5px)] w-[40px] -translate-y-1/2 text-right font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{draftCareer}</span>
                        {/* Figma 문구 " 년차" 앞 공백은 글자 폭에 들어가 있어서 살린다 */}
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
