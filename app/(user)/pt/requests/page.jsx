import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import PtBookingList from "@/components/user/PtBookingList";

// 회원앱 신청내역. Figma 신청내역(1:6796), 다크(31:23868) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 마이피티(1:6119, /pt)로 간다
// 카드 목록과 카드 아래 변경하기, 취소하기, 일정보기, 문의하기는 PtBookingList 가 그린다 (GET /api/pt-bookings, 예약 변경 화면, 대기 신청과 시작 전인 승인 신청 취소)
export default function Page() {
    return (
        <div>
            {/* 제목은 Figma 에서 화면 가운데보다 1.31px 오른쪽에 있다. Figma 뒤로가기 화살표 가운데(29.5, 26)에 22px 아이콘 화살표 가운데를 맞춘다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[12.143px]">
                <BackButton fallbackHref="/pt" className="mt-[2.857px]"/>
                <h1 className="relative left-[1.31px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">신청 내역</h1>
                {/* Figma '신청 내역 / 승인 후'(1879:32009)의 [PT 알림]. 알림 화면의 PT 분류로 간다 */}
                <Link href="/notifications?category=PT" className="touch-target relative mt-[5px] justify-self-end font-bold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">PT 알림</Link>
            </header>

            <PtBookingList/>
        </div>
    );
}
