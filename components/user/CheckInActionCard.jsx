import {labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";

// 체크인 화면 최근 출석 아래의 QR 체크인 카드 (Figma 에 없는 줄, 사용자 지시 11-30). QR 체크인(QrCheckIn)이 그린다
// 비콘 [체크인], [퇴장] 카드도 이 모양이었는데 12-09 에 자동 입장, 6시간 자동 퇴장으로 바꾸며 지웠다

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 카드 안 버튼 (QR 코드 찍기)
export const checkInActionButtonClassName = `mt-[12px] h-[48px] w-full disabled:cursor-default disabled:opacity-60 ${labelClassName} ${primaryButtonClassName}`;

// title: 카드 제목, description: 제목 아래 안내, children: 버튼
export default function CheckInActionCard({title, description, children}) {
    return (
        <section className="mt-[24px] mr-[19.7px] ml-[20.3px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            <h2 className={`font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{title}</h2>
            <p className={`mt-[2px] font-normal break-keep ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{description}</p>
            {children}
        </section>
    );
}
