'use client';

import {useId} from "react";
import Skeleton from "@/components/app/Skeleton";
import {TRAINER_INTRODUCTION_MAX_LENGTH} from "@/lib/util/constants";
import {bodySmallClassName, primaryTextClassName, textareaBorderClassName, textareaFieldClassName} from "@/components/trainer/trainerClassNames";
import {bodyClassName, tertiaryTextClassName, titleClassName} from "@/components/trainer/profileClassNames";

// 트레이너 프로필 편집의 소개, 한 줄 소개 입력. 내 프로필 값으로 시작하고(적지 않았으면 빈칸), Figma 문구는 placeholder 로 쓴다
// 값은 프로필 편집 폼(ProfileEditForm)이 들고 저장하기가 introduction, one_line_introduction 으로 보낸다
// 글자 수(0 / 200, 0 / 80)는 입력한 글자 수를 따라간다
// 소개 칸(PROT / Input / Textarea)은 컴포넌트 세트의 Focus(테두리 brand primary 40%), Error 상태를 쓴다
// Error 는 이 화면 인스턴스의 Error message 속성(최대 200자까지 입력할 수 있어요. 내용을 줄여주세요.)이라 200자를 넘기면 보여 준다
// 소개 칸은 Figma 처럼 한 칸(62px)에서 시작해 글이 늘면 함께 늘어난다 (field-sizing 을 지원하지 않는 브라우저는 칸 안에서 스크롤)
// 한 줄 소개 칸(PROT / Card, Kind=Secondary)은 상태 변형이 없어 80자까지만 입력받는다
// Figma 두 묶음은 제목 크기(18px, 20px), 제목 들여쓰기(8px, 0), 글자 수 모양과 자리가 서로 달라 그려진 대로 둔다

// 소개 최대 길이는 constants 의 TRAINER_INTRODUCTION_MAX_LENGTH (넘으면 프로필 편집 저장하기를 막는다). 한 줄 소개는 백엔드 ONE_LINE_INTRODUCTION_MAX_LENGTH
const INTRO_MAX_LENGTH = TRAINER_INTRODUCTION_MAX_LENGTH;
const ONE_LINE_MAX_LENGTH = 80;

const introTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

// 입력한 글자는 본문 색, placeholder 는 Figma 글자색이다
const introFieldClassName = `mt-[10px] ${textareaFieldClassName}`;

const introBorderClassName = textareaBorderClassName;

const introErrorBorderClassName = 'border-[var(--prot-color-border-error)] dark:border-[var(--prot-dark-feedback-error)]';

// introduction, onIntroductionChange: 소개 값과 바꾸기, oneLineIntroduction, onOneLineIntroductionChange: 한 줄 소개 값과 바꾸기
export default function ProfileIntroFields({introduction, onIntroductionChange, oneLineIntroduction, onOneLineIntroductionChange}) {
    const introId = useId();
    const introErrorId = useId();
    const oneLineIntroId = useId();

    const isIntroTooLong = introduction.length > INTRO_MAX_LENGTH;

    return (
        <>
            <section className="mt-[26.87px]">
                <div className="flex items-start justify-between gap-[12px] pr-[10.94px] pl-[8px]">
                    <label htmlFor={introId} className={introTitleClassName}>소개</label>
                    <span className={`mt-[4.67px] font-medium whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{`${introduction.length} / ${INTRO_MAX_LENGTH}`}</span>
                </div>
                <textarea
                    id={introId}
                    rows={1}
                    value={introduction}
                    onChange={event => onIntroductionChange(event.target.value)}
                    placeholder="예) 함께 무릎 통증 없는 하체를 만들어드릴게요"
                    aria-invalid={isIntroTooLong}
                    aria-describedby={isIntroTooLong ? introErrorId : undefined}
                    className={`${introFieldClassName} ${isIntroTooLong ? introErrorBorderClassName : introBorderClassName}`}
                />
                {isIntroTooLong && (
                    <p id={introErrorId} className="mt-[8px] font-normal text-[12px] leading-[18px] text-[color:var(--prot-color-border-error)] dark:text-[color:var(--prot-dark-text-primary)]">최대 200자까지 입력할 수 있어요. 내용을 줄여주세요.</p>
                )}
            </section>

            <section className="mt-[9.54px]">
                {/* Figma 글자 수는 본문 오른쪽 끝보다 3.36px 바깥까지 나와 있다 */}
                <div className="flex items-start justify-between gap-[12px]">
                    <label htmlFor={oneLineIntroId} className={`font-extrabold whitespace-nowrap ${titleClassName} ${primaryTextClassName}`}>한 줄 소개</label>
                    <span className={`mt-[6.3px] -mr-[3.36px] font-semibold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`}>{`${oneLineIntroduction.length} / ${ONE_LINE_MAX_LENGTH}`}</span>
                </div>
                {/* 다크 시안은 테두리가 진하고 위쪽 안에 흰 5% 1px 선(inset 그림자)과 그림자가 있다 */}
                <textarea
                    id={oneLineIntroId}
                    value={oneLineIntroduction}
                    maxLength={ONE_LINE_MAX_LENGTH}
                    onChange={event => onOneLineIntroductionChange(event.target.value)}
                    placeholder="예) 함께 무릎 통증 없는 하체를 만들어드릴게요"
                    className={`mt-[10.43px] block h-[88.004px] w-full resize-none overflow-y-auto rounded-[19.329px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] p-[16px] font-normal outline-none ${bodyClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-supporting-757575)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[0px_4px_12px_0px_rgba(20,20,20,0.2),inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
                />
            </section>
        </>
    );
}

// 내 프로필을 받기 전 자리. 제목(소개, 한 줄 소개)은 그대로 두고 글자 수와 입력칸을 같은 크기의 상자로 그린다
export function ProfileIntroFieldsSkeleton() {
    return (
        <>
            <section className="mt-[26.87px]">
                <div className="flex items-start justify-between gap-[12px] pr-[10.94px] pl-[8px]">
                    <span className={introTitleClassName}>소개</span>
                    <Skeleton className="mt-[7.67px] h-[14px] w-[56px] rounded-[4px]"/>
                </div>
                <Skeleton className="mt-[10px] h-[62px] rounded-[18px]"/>
            </section>
            <section className="mt-[9.54px]">
                <div className="flex items-start justify-between gap-[12px]">
                    <span className={`font-extrabold whitespace-nowrap ${titleClassName} ${primaryTextClassName}`}>한 줄 소개</span>
                    <Skeleton className="mt-[9.3px] h-[14px] w-[48px] rounded-[4px]"/>
                </div>
                <Skeleton className="mt-[10.43px] h-[88.004px] rounded-[19.329px]"/>
            </section>
        </>
    );
}
