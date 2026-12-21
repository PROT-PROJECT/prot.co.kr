'use client';

import {useId} from "react";
import {primaryTextClassName} from "@/components/trainer/trainerClassNames";

const MEMO_MAX_LENGTH = 300;

export default function LessonMemoInput({memo, onChange, onBlur, className = ''}) {
    const inputId = useId();
    const titleId = useId();

    return (
        <section className={className}>
            <label id={titleId} htmlFor={inputId} className={`block font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>수업 메모</label>
            <label htmlFor={inputId} className="relative mt-[10px] block h-[124px] cursor-text rounded-[15.412px] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]">
                <textarea
                    id={inputId}
                    aria-labelledby={titleId}
                    value={memo}
                    maxLength={MEMO_MAX_LENGTH}
                    onChange={event => onChange(event.target.value)}
                    onBlur={onBlur}
                    className={`block h-[55.04px] w-full resize-none bg-transparent px-[15.04px] pt-[15.04px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] outline-none ${primaryTextClassName}`}
                />
                <span className={`absolute top-[58.04px] right-[29.04px] font-extrabold whitespace-nowrap text-[11px] leading-[normal] dark:top-[56.81px] dark:right-[13.04px] ${primaryTextClassName}`}>{`${memo.length} / ${MEMO_MAX_LENGTH}`}</span>
            </label>
        </section>
    );
}
