import BackButton from "@/components/app/BackButton";
import BookingRequestList from "@/components/trainer/BookingRequestList";

// 트레이너앱 수업 예약 승인 신청 목록. Figma 수정본 수업 예약 승인 · 신청 목록(1:9779, 예전 PT 예약 신청 · 목록), 다크(31:29952) 390x844 기준
// 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다. 탭바가 없는 화면이다
// 들어오는 연결: 일정 오른쪽 위 예약 신청 아이콘(1:9567). 뒤로가기는 Figma 연결이 없어 돌아갈 기록이 없으면 일정으로 간다
// 신청 카드와 요청 상세 바텀시트는 BookingRequestList 가 그린다
export default function Page() {
    return (
        <div>
            {/* 뒤로가기는 Figma 24px 아이콘 자리(x 18, y 14.01) 가운데에 22px 공용 버튼 가운데를 맞춘다. 제목은 화면 가운데에 있다 */}
            <header className="relative pt-[15.01px] pl-[19px]">
                <BackButton fallbackHref="/trainer/schedule"/>
                <h1 className="pointer-events-none absolute top-[12.14px] right-0 left-0 text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">수업 예약 승인</h1>
            </header>

            <BookingRequestList/>
        </div>
    );
}
