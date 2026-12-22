import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import MessageIcon from "@/components/app/MessageIcon";
import TrainerCenterSelect from "@/components/trainer/TrainerCenterSelect";
import {primaryTextClassName} from "@/components/trainer/trainerClassNames";
import {TrainerMessageDot, TrainerNotificationDot} from "@/components/trainer/TrainerHomeDots";
import TrainerHomeSummary from "@/components/trainer/TrainerHomeSummary";
import TrainerNextLessonCard from "@/components/trainer/TrainerNextLessonCard";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import TrainerTodaySchedule from "@/components/trainer/TrainerTodaySchedule";

// 트레이너앱 홈. Figma 수정본 홈 · 오늘 일정 있음(1:10657), 다크(31:26542) 390x844 기준 (수정본 반영 12-04)
// 상태 시안: 홈 · 오늘 일정 없음(1:11412, 다크 31:26806), 홈 · 등록 회원 없음(1:11494, 다크 31:26724), 홈 · 수업 중(1:11230, 444px, 다크 31:26888) 은 API 응답으로 나눈다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 수정본은 인사말과 센터명 줄을 지우고, 머리줄 왼쪽을 근무 센터 선택(TrainerCenterSelect)으로, 그 아래에 다음 수업 카드(TrainerNextLessonCard)를 두었다
// Figma 는 본문을 안쪽 스크롤로 그렸고, 오늘의 일정은 그 안에서 506px 로 잘린 영역에 첫 행(08:00)이 위로 77.58px 스크롤된 모습이다. 문서 스크롤로 바꾸고 모든 행을 그린다
// 이동: 메시지(1:10980), 알림(1:10847), 전체(전체일정 1:11007), 일정 바로가기(일정 1:9306), 회원 추가하기(회원추가 1:11997). 경로는 퍼블리싱 결정 트레이너앱.md 의 화면과 경로 표를 따른다
// 요약 카드는 TrainerHomeSummary, 오늘의 일정 제목 줄과 목록은 TrainerTodaySchedule, 아이콘 점은 TrainerHomeDots 가 그린다 (03 화면별 API)

export default function Page() {
    return (
        // Figma 본문 영역은 아래 90px 까지지만 탭바 뒤 띠가 120px 이라, 끝까지 스크롤하면 마지막 행이 띠에 가린다. 띠 높이만큼 비운다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[120px]">
            {/* 수정본에서 인사말 제목이 없어져 화면 제목은 스크린 리더에만 둔다 */}
            <h1 className="sr-only">홈</h1>
            <header className="flex items-start justify-between gap-[12px] pt-[11.89px] pr-[17.81px] pl-[20px]">
                {/* 근무 센터 선택 버튼은 위 13px 에 있다 (종 아이콘보다 1.11px 아래) */}
                <TrainerCenterSelect className="mt-[1.11px]"/>
                <div className="flex flex-none items-start gap-[8px]">
                    {/* Figma 메시지 아이콘은 점이 그림 안에 있는 봉투지만, 회원앱 홈과 같이 사용자 지시(12-11)로 마이의 말풍선(MessageIcon)을 옆 종 아이콘과 같은 24px, 같은 색으로 그린다 */}
                    {/* 점은 읽지 않은 대화가 있을 때만 회원앱 홈과 같은 자리(위 1px, 왼쪽 20px)에 그린다 */}
                    <Link href="/trainer/messages" aria-label="메시지" className="relative mt-[1px] block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[4px]">
                        <MessageIcon className={`size-[24px] ${primaryTextClassName}`}/>
                        <TrainerMessageDot className="top-[1px] left-[20px]"/>
                    </Link>
                    {/* Figma 종 아이콘은 24px 상자 가운데에서 0.37px 왼쪽에 둔 그림이다. 회원앱 홈의 같은 자리 그림(icon_bell.svg)과 같다 */}
                    <Link href="/trainer/notifications" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[4px] before:-right-[10px]">
                        <ThemeImg src="/images/user-home/icon_bell.svg" darkSrc="/images/user-home/icon_bell_dark.svg" width={24} height={24} alt="알림"/>
                        <TrainerNotificationDot className="top-[2px] right-[2px]"/>
                    </Link>
                </div>
            </header>

            <main>
                <TrainerHomeSummary/>

                {/* 진행 중, 다음 수업 카드는 오늘 PT 등 요약 칸 아래에 둔다 (디자인 피드백) */}
                <div className="mt-[12px]">
                    <TrainerNextLessonCard/>
                </div>

                <TrainerTodaySchedule/>
            </main>

            <TrainerTabBar selectedTabKey="home"/>
        </div>
    );
}
