import ThemeImg from "@/components/ThemeImg";

export default function CertificateAddButton({onClick, className = ''}) {
    return (
        <button type="button" onClick={onClick} className={`flex h-[52px] w-full cursor-pointer items-start justify-center gap-[6px] rounded-[16.568px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[16.13px] pr-[1px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)] ${className}`}>
            <ThemeImg className="mt-[3px] flex-none" src="/images/trainer-profile/icon_plus_muted.svg" darkSrc="/images/trainer-profile/icon_plus_muted_dark.svg" width={18} height={18} alt=""/>
            <span className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">자격증 추가하기</span>
        </button>
    );
}
