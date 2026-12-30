'use client';

import {useId} from "react";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {bodySmallClassName, borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";

// 요금 결제 화면의 창 틀. Figma 구독 관리 / 계약 요금과 서비스 종료의 창 여섯 개가 같은 모양이다 (제목과 닫기, 설명, 값 줄, 회색 안내, 버튼)

const buttonClassName = `flex h-[44px] cursor-pointer items-center justify-center rounded-[12px] border px-[14px] font-bold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${bodySmallClassName}`;
export const billingDialogSecondaryClassName = `flex-1 ${buttonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
export const billingDialogPrimaryClassName = `flex-[2] ${buttonClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

// 시안 Dark 는 강조 값도 빨강이다 (공용 brandTextClassName 은 다크에서 흰색)
const accentTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';

// rows: {label, value, isAccent}. null 인 줄은 위아래 묶음을 가르는 선이다. box: 값 줄 위의 강조 상자, note: 회색 안내, children: 아래 버튼
export default function BillingDialog({isOpen, onClose, title, description, box = null, rows = [], note = null, children}) {
    const titleId = useId();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="max-w-[400px] rounded-[20px] bg-[var(--prot-color-surface-default)] p-[24px] dark:bg-[var(--prot-dark-background-main)]"
        >
            <div className="flex items-start justify-between gap-[12px]">
                <h2 id={titleId} className={`break-keep font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{title}</h2>
                <button type="button" onClick={onClose} aria-label="닫기" className="flex size-[24px] flex-none cursor-pointer items-center justify-center">
                    <ThemeImg className="size-[18px]" src="/images/app-common/icon_close.svg" darkSrc="/images/app-common/icon_close_dark.svg" width={18} height={18} alt=""/>
                </button>
            </div>
            <p className={`mt-[10px] break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</p>

            {box}

            <dl className="mt-[14px]">
                {rows.map((row, index) => (row === null
                    ? <div key={index} className={`my-[8px] border-t ${borderColorClassName}`}/>
                    : (
                        <div key={row.label} className={`flex min-h-[36px] items-center justify-between gap-[16px] ${bodySmallClassName}`}>
                            <dt className={`flex-none ${secondaryTextClassName}`}>{row.label}</dt>
                            <dd className={`min-w-0 text-right font-bold wrap-anywhere tabular-nums ${row.isAccent ? accentTextClassName : primaryTextClassName}`}>{row.value}</dd>
                        </div>
                    )))}
            </dl>

            {note !== null && (
                <div className={`mt-[12px] flex flex-col gap-[4px] rounded-[10px] bg-[var(--prot-color-surface-canvas)] px-[14px] py-[12px] break-keep dark:bg-[var(--prot-dark-background-secondary)] ${captionClassName} ${secondaryTextClassName}`}>{note}</div>
            )}

            <div className="mt-[18px] flex gap-[8px]">{children}</div>
        </CenterModal>
    );
}
