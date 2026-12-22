import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import TrainerWeekSchedule from "@/components/user/TrainerWeekSchedule";

// 회원앱 트레이너 시간표. Figma 시간표보기_회원(1:7437), 다크(31:24636) 390x844 기준
// 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다
// 주간 격자(요일 머리 날짜, 예약 가능 칸, 마감 칸)와 범례는 GET /api/trainers/{trainer}/availabilities 로 그린다 (TrainerWeekSchedule)
// Figma 프로토타입에 이 화면의 클릭 연결이 없다. 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 예약(일정)_회원(1:8162, /trainers/{id}/booking/schedule) 으로 간다
// 머리줄 오른쪽 [예약 관리](Figma 수정본 997:19828, 다크 997:19830)는 연결이 없어 내 PT 예약 신청을 모아 보는 신청내역(/pt/requests)으로 간다 (퍼블리싱 결정.md)
// 예약(일정)은 고른 상품 없이 열면 예약(옵션)으로 보낸다

export default async function Page(props) {
    const params = await props.params;
    return (
        // Figma 본문 영역은 화면 아래 123.41px 위에서 끝난다. 낮은 화면에서 끝까지 스크롤했을 때 범례가 아래 띠에 가리지 않게 그만큼 비운다
        <div className="pb-[123.41px]">
            {/* 뒤로가기는 Figma 에서 x 19.81 에 있다. 제목은 화면 가운데보다 0.69px 왼쪽(50% - 0.69px)에, 뒤로가기 아이콘 가운데보다 0.67px 위에 있다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px]">
                <BackButton className="-ml-[0.19px]" fallbackHref={`/trainers/${params.id}/booking/schedule`}/>
                <h1 className="relative -top-[0.67px] -left-[0.69px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">트레이너 시간표</h1>
                {/* PROT / Controls (Kind=Secondary, Size=Medium) 71x36. Figma 는 화면 오른쪽 16px, 본문 위 5px 에 두어 가운데가 뒤로가기와 같다. 머리줄 높이(22px)는 그대로 두고 위아래로 7px 씩 넘친다. 누르는 영역은 touch-target 으로 44px 까지 넓힌다 */}
                <Link href="/pt/requests" className={`relative -my-[7px] -mr-[4px] h-[36px] justify-self-end touch-target text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${secondaryButtonClassName}`}>예약 관리</Link>
            </header>

            <main>
                <TrainerWeekSchedule trainerId={params.id}/>
            </main>

            {/* 화면 아래 띠. 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다. Figma 띠는 화면 아래 끝에서 0.74px 떠 있다 */}
            <div className="pointer-events-none fixed inset-x-0 bottom-[0.74px] mx-auto h-[calc(114.67px+env(safe-area-inset-bottom))] max-w-[var(--app-max-width)] bg-linear-to-t from-[#f6f6f6] from-60% to-[rgba(246,246,246,0)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]"/>
        </div>
    );
}
