import Link from "next/link";
import {primaryButtonClassName} from "@/components/app/commonClassNames";

// 회원앱 빈 화면. Figma 첫 이용 빈 상태(1837:43666 필터 결과 없음, 1837:44535 마이 트레이너 등록 전): 제목, 두 줄 설명, 아래 버튼
// title: 제목, description: 설명 (줄바꿈은 '\n'), actionLabel: 버튼 글자, href: 버튼이 갈 화면 (없으면 onAction 을 부른다), className: 위 여백
export default function UserEmptyState({title, description, actionLabel, href, onAction, className = ''}) {
    const buttonClassName = `${primaryButtonClassName} mt-[16px] h-[48px] w-full text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`;

    return (
        <div className={`flex flex-col items-center px-[28px] text-center ${className}`}>
            <h3 className="w-full font-bold break-keep text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h3>
            <p className="mt-[6px] w-full font-normal break-keep whitespace-pre-line text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{description}</p>
            {href
                ? <Link href={href} className={buttonClassName}>{actionLabel}</Link>
                : <button type="button" onClick={onAction} className={buttonClassName}>{actionLabel}</button>}
        </div>
    );
}
