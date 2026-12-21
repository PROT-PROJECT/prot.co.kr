'use client';

import {useId} from "react";
import Skeleton from "@/components/app/Skeleton";
import {TRAINER_INTRODUCTION_MAX_LENGTH} from "@/lib/util/constants";
import {bodySmallClassName, primaryTextClassName, textareaBorderClassName, textareaFieldClassName} from "@/components/trainer/trainerClassNames";
import {bodyClassName, tertiaryTextClassName, titleClassName} from "@/components/trainer/profileClassNames";

const INTRO_MAX_LENGTH = TRAINER_INTRODUCTION_MAX_LENGTH;
const ONE_LINE_MAX_LENGTH = 80;

const introTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const introFieldClassName = `mt-[10px] ${textareaFieldClassName}`;

const introBorderClassName = textareaBorderClassName;

const introErrorBorderClassName = 'border-[var(--prot-color-border-error)] dark:border-[var(--prot-dark-feedback-error)]';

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
                <div className="flex items-start justify-between gap-[12px]">
                    <label htmlFor={oneLineIntroId} className={`font-extrabold whitespace-nowrap ${titleClassName} ${primaryTextClassName}`}>한 줄 소개</label>
                    <span className={`mt-[6.3px] -mr-[3.36px] font-semibold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`}>{`${oneLineIntroduction.length} / ${ONE_LINE_MAX_LENGTH}`}</span>
                </div>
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
