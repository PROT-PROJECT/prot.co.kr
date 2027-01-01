import Link from "next/link";

// 서명 전인 이용권에 붙이는 안내. 누르면 서명 화면으로 간다 (Figma 에 없는 예비 시안)
export default function SignFirstLink({contractId, className = ''}) {
    return (
        <Link href={`/mypage/contracts/${contractId}`} className={`flex items-center justify-between gap-[12px] rounded-[14px] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] px-[16px] py-[12px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] ${className}`}>
            <span className="min-w-0 break-keep">계약서에 서명하면 이용할 수 있어요</span>
            <span className="flex-none font-bold text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">서명하기 ›</span>
        </Link>
    );
}
