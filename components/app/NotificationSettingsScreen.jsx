import BackButton from "@/components/app/BackButton";
import NotificationSettingList from "@/components/app/NotificationSettingList";

export default function NotificationSettingsScreen({fallbackHref, variant}) {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[2.87px]"/>
                <h1 className="relative left-[1.31px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">알림 설정</h1>
            </header>

            <main>
                <NotificationSettingList variant={variant}/>
                <p className="mt-[13.278px] mr-[24.23px] ml-[24px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">야간(21:00~08:00)에는 마케팅 알림이 발송되지 않아요.<br/>기기 설정에서 PROT 알림이 켜져 있어야 수신됩니다.</p>
            </main>
        </div>
    );
}
