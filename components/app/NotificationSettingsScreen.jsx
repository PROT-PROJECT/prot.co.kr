import BackButton from "@/components/app/BackButton";
import {MarketingSettingsLink} from "@/components/app/MarketingSettingsScreen";
import NotificationSettingList from "@/components/app/NotificationSettingList";

// 알림 설정 화면. Figma 알림설정_회원(1:5308, 다크 31:25847), 알림설정_트레이너(1:8605, 다크 31:31781) 390x844 기준
// 두 앱의 시안이 좌표, 색, 문구가 같고 항목 하나(PT 신청 결과, PT 예약 알림)만 달라서 같이 쓴다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// Figma 뒤로가기 아이콘은 23.996px 이다. 공용 뒤로가기(22px)를 쓰고 가운데를 Figma 아이콘 가운데(x 30, y 26)에 맞춘다
// 카드 아래 안내 문구는 문장마다 줄을 바꾼다 (사용자 지시 11-25)

// fallbackHref: 돌아갈 기록이 없을 때 뒤로가기가 가는 마이 주소
// variant: 'user', 'trainer'. 항목 카드는 NotificationSettingList 가 그 앱의 알림 설정 API 로 그린다
export default function NotificationSettingsScreen({fallbackHref, variant}) {
    return (
        <div>
            {/* 제목은 Figma 에서 화면 가운데보다 1.31px 오른쪽에 있다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[2.87px]"/>
                <h1 className="relative left-[1.31px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">알림 설정</h1>
            </header>

            <main>
                <NotificationSettingList variant={variant}/>
                <MarketingSettingsLink variant={variant}/>
                <p className="mt-[13.278px] mr-[24.23px] ml-[24px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{variant === 'trainer'
                        ? <>예약·메시지 안내와 광고 수신은 별도예요.<br/>밤 9시부터 오전 8시까지는 광고를 보내지 않아요.</>
                        : <>야간(21:00~08:00)에는 마케팅 알림이 발송되지 않아요.<br/>기기 설정에서 PROT 알림이 켜져 있어야 수신됩니다.</>}</p>
            </main>
        </div>
    );
}
