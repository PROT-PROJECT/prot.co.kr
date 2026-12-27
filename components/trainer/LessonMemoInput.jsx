'use client';

import {useId} from "react";
import {primaryTextClassName} from "@/components/trainer/trainerClassNames";

// 수업 진행 중 화면의 수업 메모 제목과 입력 칸, 글자 수. Figma PROT / Card (Kind=Content 8, State=Default) 인스턴스(31:63513), 다크(31:62427)
// 값은 수업 메모(lesson.memo)로 시작하고, 저장은 화면(LessonProgress)이 입력칸을 벗어날 때와 수업종료 전에 한다 (설계 08 프론트 연동 4). 저장 버튼은 Figma 에 없다
// Figma 카드는 124px 로 늘렸지만 글자 수는 원본 80px 카드 자리(위에서 58px)에 남아 있다. 입력 글자가 글자 수와 겹치지 않게 입력 칸을 글자 수 위 두 줄로 두고, 넘치면 칸 안에서 스크롤한다
// 카드의 빈 곳을 눌러도 입력 칸에 초점이 가게 카드를 label 로 둔다. 입력 칸 이름에 글자 수가 섞이지 않게 이름은 제목으로만 정한다 (aria-labelledby)

// 서버 수업 메모 최대 길이 (Lesson::MEMO_MAX_LENGTH)
const MEMO_MAX_LENGTH = 300;

// memo: 입력값, onChange: 입력값을 받는다, onBlur: 입력칸을 벗어날 때, className: 묶음 위치 (위 간격)
export default function LessonMemoInput({memo, onChange, onBlur, className = ''}) {
    const inputId = useId();
    const titleId = useId();

    return (
        <section className={className}>
            <label id={titleId} htmlFor={inputId} className={`block font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>수업 메모</label>
            {/* 다크 시안은 위쪽 안에 흰 5% 1px 선(inset 그림자)과 그림자가 있다 */}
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
                {/* 글자 수 오른쪽 끝은 밝은 시안에서 카드 오른쪽 30px, 다크 시안에서 14px 안쪽이다 */}
                <span className={`absolute top-[58.04px] right-[29.04px] font-extrabold whitespace-nowrap text-[11px] leading-[normal] dark:top-[56.81px] dark:right-[13.04px] ${primaryTextClassName}`}>{`${memo.length} / ${MEMO_MAX_LENGTH}`}</span>
            </label>
            <p className="mt-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">건강정보는 여기에 적지 마세요. 진단명·부상 이력·복용 약 등</p>
        </section>
    );
}
