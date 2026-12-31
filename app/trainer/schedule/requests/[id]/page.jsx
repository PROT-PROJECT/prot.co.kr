import BackButton from "@/components/app/BackButton";
import TrainerBookingApproval, {TrainerApprovalTitle} from "@/components/trainer/TrainerBookingApproval";

// 트레이너앱 수업 예약 승인. Figma 수업 예약 승인 · 승인 대기(997:19968), 다크(997:20020) 390x844 기준
// 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다. 탭바가 없는 화면이다
// 들어오는 연결은 Figma 에 없어 PT 예약 신청, 변경, 취소 알림이 연다. 뒤로가기는 돌아갈 기록이 없으면 PT 예약 신청 목록(/trainer/schedule/requests)으로 간다
// 신청 카드, 회원 요청과 아래 승인 처리 줄은 TrainerBookingApproval 이 그린다
export default async function Page(props) {
    const params = await props.params;
    return (
        <div>
            {/* 뒤로가기는 Figma 24px 아이콘 자리(x 18, y 14) 가운데에 22px 공용 버튼 가운데를 맞춘다. 제목은 화면 가운데에 있다 */}
            <header className="relative pt-[15px] pl-[19px]">
                <BackButton fallbackHref="/trainer/schedule/requests"/>
                <h1 className="pointer-events-none absolute inset-x-0 top-[12px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]"><TrainerApprovalTitle bookingId={params.id}/></h1>
            </header>

            <TrainerBookingApproval bookingId={params.id}/>
        </div>
    );
}
