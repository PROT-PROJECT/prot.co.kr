import ThemeImg from "@/components/ThemeImg";

export default function PanelBackButton({onClick, ariaLabel, className = ''}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={ariaLabel}
            className={`flex size-[32.144px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-icon-button-cornerradius-8-25801944732666,8.258px)] border-[1.032px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}
        >
            <ThemeImg className="size-[17.146px]" src="/images/owner-common/icon_back.svg" darkSrc="/images/owner-common/icon_back_dark.svg" width={17} height={17} alt=""/>
        </button>
    );
}
