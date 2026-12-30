import Link from "next/link";
import {primaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";

// 회원앱 빈 화면. Figma 첫 이용 빈 상태(1837:43666 필터 결과 없음, 1837:44535 마이 트레이너 등록 전): 제목, 두 줄 설명, 아래 버튼
// title: 제목, description: 설명 (줄바꿈은 '\n'), actionLabel: 버튼 글자, href: 버튼이 갈 화면 (없으면 onAction 을 부른다), className: 위 여백
// secondaryLabel, secondaryHref: 버튼 왼쪽의 흰 버튼 (1837:42000 신청 내역 첫 신청 전)
export default function UserEmptyState({title, description, actionLabel, href, onAction, actionDisabled = false, secondaryLabel, secondaryHref, className = ''}) {
    const sizeClassName = 'h-[48px] min-w-0 flex-1 text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';
    const buttonClassName = `${primaryButtonClassName} ${sizeClassName}`;

    return (
        <div className={`flex flex-col items-center px-[28px] text-center ${className}`}>
            <h3 className="w-full font-bold break-keep text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h3>
            <p className="mt-[6px] w-full font-normal break-keep whitespace-pre-line text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{description}</p>
            <div className="mt-[16px] flex w-full gap-[8px]">
                {secondaryHref && <Link href={secondaryHref} className={`${secondaryButtonClassName} ${sizeClassName}`}>{secondaryLabel}</Link>}
                {href
                    ? <Link href={href} className={buttonClassName}>{actionLabel}</Link>
                    : <button type="button" onClick={onAction} disabled={actionDisabled} className={buttonClassName}>{actionLabel}</button>}
            </div>
        </div>
    );
}
