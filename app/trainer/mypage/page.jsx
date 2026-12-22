import Link from "next/link";
import LogoutMenuButton from "@/components/app/LogoutMenuButton";
import MenuRowContent from "@/components/app/MenuRowContent";
import HeaderIcons from "@/components/app/HeaderIcons";
import SupportMenuButton from "@/components/app/SupportMenuButton";
import {menuRowClassName} from "@/components/app/commonClassNames";
import {TrainerMessageDot, TrainerNotificationDot} from "@/components/trainer/TrainerHomeDots";
import TrainerMypageMenuList from "@/components/trainer/TrainerMypageMenuList";
import TrainerMypageProfileCard from "@/components/trainer/TrainerMypageProfileCard";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import TrainerWithdrawButton from "@/components/trainer/TrainerWithdrawButton";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

// 트레이너앱 마이. Figma 마이_트레이너(1:8441), 다크 마이_트레이너(31:30940) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 프로필 카드는 TrainerMypageProfileCard(GET /api/trainer/profile), 관리 메뉴는 TrainerMypageMenuList(회원 만족도 신규 N, GET /api/trainer/satisfaction) 가 그린다 (16 화면별 API)
// 헬스장 관리는 Figma 연결이 내 프로필(1:8497)이지만, 제목이 헬스장 관리인 근무 센터 목록(1:9175)으로 가고 내 프로필은 프로필 카드(사진, 이름 줄)를 눌러 간다 (퍼블리싱 결정 트레이너앱.md)
// 로그아웃 행과 트레이너 탈퇴는 Figma 에 없어 회원 마이(1:5194)의 로그아웃 행, 회원 탈퇴 글자 버튼과 같은 모양으로 고객센터 아래에 둔다. 이대로 정했다 (사용자 지시 12-01, 확정된 것 16-6 일부, 트레이너-1)
// 고객센터는 Figma 에 갈 화면이 없어 전화 문의 바텀시트를 띄운다 (사용자 지시 12-14, SupportMenuButton). 카카오톡 문의는 채널 주소를 받지 못해 주석처리했다 (12-15)
// 약관 및 정책 행은 Figma 에 없다. 가입한 뒤에 약관과 개인정보 처리방침을 다시 볼 곳이 없어 회원앱 마이와 같이 고객센터 아래에 둔다 (사용자 지시 12-14, /trainer/policy)
// 머리줄 메시지(대화 목록), 알림 아이콘은 Figma 에 없지만 사용자 지시(12-11)로 회원앱 마이처럼 둔다. 읽지 않은 대화, 알림이 있으면 홈과 같이 점을 그린다 (TrainerHomeDots)
// 경로는 퍼블리싱 결정 트레이너앱.md 의 화면과 경로 표를 따른다

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function Page() {
    return (
        // Figma 본문 영역은 아래 90px 까지지만 탭바 뒤 띠가 120px 이라 띠 높이만큼 비운다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[120px]">
            <header className="flex items-start justify-between pt-[9px] pr-[18.81px] pl-[20px]">
                <h1 className={`font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>마이</h1>
                {/* 메시지, 알림 아이콘은 트레이너 홈, 회원앱과 같은 HeaderIcons 다 */}
                <HeaderIcons className="mt-[3px]" messagesHref="/trainer/messages" notificationsHref="/trainer/notifications" MessageDot={TrainerMessageDot} NotificationDot={TrainerNotificationDot}/>
            </header>

            <main className="px-[20px]">
                <TrainerMypageProfileCard/>

                <h2 className={`mt-[26.56px] ml-[8px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>관리</h2>
                <TrainerMypageMenuList/>

                {/* Figma 고객센터 행은 관리 목록 아래 233.45px 떨어져 스크롤해야 보이는 자리에 있다. 같은 메뉴 행 모양이라 넣고, 간격은 카드와 관리 묶음 사이 간격(26.56px)으로 둔다 */}
                {/* 로그아웃 행과 트레이너 탈퇴는 회원 마이처럼 메뉴 행 사이 간격(8px)으로 잇는다 */}
                <div className="mt-[26.56px] flex flex-col gap-[8px]">
                    <SupportMenuButton/>
                    <Link href={TRAINER_POLICY_PATH} className={menuRowClassName}>
                        <MenuRowContent label="약관 및 정책"/>
                    </Link>
                    <LogoutMenuButton guard="trainer"/>
                    <TrainerWithdrawButton/>
                </div>
            </main>

            <TrainerTabBar selectedTabKey="my"/>
        </div>
    );
}
