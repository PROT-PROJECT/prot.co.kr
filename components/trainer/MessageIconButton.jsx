import ThemeImg from "@/components/ThemeImg";

export default function MessageIconButton({onClick, disabled}) {
    return (
        <button type="button" onClick={onClick} disabled={disabled} className="flex size-[52px] flex-none cursor-pointer items-center justify-center rounded-[115.327px] border-[1.153px] border-[var(--prot-color-supporting-eeeeef)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            <ThemeImg className="size-[22.004px] flex-none" src="/images/trainer-schedule/icon_message.svg" darkSrc="/images/trainer-schedule/icon_message_dark.svg" width={22} height={22} alt="메시지"/>
        </button>
    );
}
