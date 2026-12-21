import ThemeImg from "@/components/ThemeImg";

export default function AuthCheckBox({checked}) {
    return (
        <span className={`relative mt-[1.66px] h-[18px] w-[20px] flex-none rounded-[5px] border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[rgba(245,67,54,0.4)] ${checked
            ? 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]'
            : 'border-[#8a8a8a] dark:border-[#777]'}`}>
            {checked && <ThemeImg className="absolute top-[0.34px] left-[0.33px] size-[16px]" src="/images/owner-auth/icon_check.svg" darkSrc="/images/owner-auth/icon_check_dark.svg" width={16} height={16} alt=""/>}
        </span>
    );
}
