import {Suspense} from "react";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import AvailabilityRegister from "@/components/trainer/AvailabilityRegister";
import TrainerWeekSchedule from "@/components/trainer/TrainerWeekSchedule";

// 트레이너앱 일정. Figma 일정_트레이너(1:9306), 다크(31:29198) 390x844 기준
// 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다
// 일정_트레이너(1:9918)는 같은 화면이고 들어오는 연결이 없어 만들지 않는다 (퍼블리싱 결정 트레이너앱.md)
// 주간 시간표는 회원앱 트레이너 시간표(/trainers/{id}/schedule)와 같은 방식(시간 열 30px + 요일 7열 격자, 겹쳐 그리는 칸은 열에 맞춤)으로 그린다
//   Figma 는 두 화면을 컴포넌트가 아닌 각자의 프레임으로 그렸고 줄 높이(26px, 28px), 칸 모양, 범례가 달라 따로 그린다
// 이동: 오른쪽 위 예약 신청 아이콘 → PT 예약 신청 목록(1:9779), 달력 아이콘 → 전체일정(1:9603). 오른쪽 아래 + 버튼은 가능시간 등록 바텀시트를 띄운다
// 시간표의 수업 칸을 누르면 수업 상세 바텀시트를 띄운다 (Figma 에 없음, 사용자 지시 12-11, LessonDetailSheet)
// 머리줄과 시간표는 그 주 가능시간과 수업(GET /api/trainer/availabilities)으로 TrainerWeekSchedule 이 그린다. 예약 신청 아이콘의 빨간 점은 승인 대기 신청 수(GET /api/trainer/pt-bookings?is_responded=0)로 그린다
export default function Page() {
    return (
        // Figma 본문 영역은 화면 아래 90.41px 위에서 끝나고 그 안 아래 여백이 109.59px 이라, 끝까지 스크롤하면 시간표가 화면 아래 200px 위에 온다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[200px]">
            <Suspense fallback={null}>
                <TrainerWeekSchedule/>
            </Suspense>

            <TrainerTabBar selectedTabKey="schedule"/>
            {/* + 버튼은 탭바 위에 그린다 (Figma 레이어 순서) */}
            <Suspense fallback={null}>
                <AvailabilityRegister/>
            </Suspense>
        </div>
    );
}
