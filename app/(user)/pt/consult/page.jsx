import BackButton from "@/components/app/BackButton";
import ConsultForm from "@/components/user/ConsultForm";
import ConsultGymCard from "@/components/user/ConsultGymCard";

// 회원앱 상담 신청. Figma 상담신청_회원(1:6850), 다크(31:23922) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 마이피티(1:6634 상담 신청, /pt)로 간다
// 헬스장 카드는 ConsultGymCard(저장된 내 정보(useAuth 의 user)), 방문 목적, 날짜, 시간, 요청 사항, 아래 고정 띠는 ConsultForm(상담 available-times, 신청)이 그린다
export default function Page() {
    return (
        <div>
            {/* 제목은 Figma 에서 화면 가운데보다 1px 왼쪽에 있다. 뒤로가기는 Figma 아이콘(22px)과 같은 자리다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[10.33px]">
                <BackButton fallbackHref="/pt" className="mt-[1.67px]"/>
                <h1 className="relative -left-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">상담 신청</h1>
            </header>

            <ConsultGymCard className="mx-[20px] mt-[17.67px]"/>

            <ConsultForm/>
        </div>
    );
}
