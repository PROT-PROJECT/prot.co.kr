import "@/public/css/tailwind.css";
import "@/public/css/prot-tokens.css";
import AppBackButton from "@/components/app/AppBackButton";
import AppFrame from "@/components/app/AppFrame";
import {AppSelectLayer} from "@/components/app/AppSelect";
import AppPushNotifications from "@/components/app/AppPushNotifications";
import AppRealtimeMessages from "@/components/app/AppRealtimeMessages";
import AppSplashScreen from "@/components/app/AppSplashScreen";
import AppSystemBars from "@/components/app/AppSystemBars";
import AppTokenRenewal from "@/components/app/AppTokenRenewal";
import DialogHost from "@/components/app/DialogHost";
import NetworkErrorOverlay from "@/components/app/NetworkErrorOverlay";
import SessionExpiredOverlay from "@/components/app/SessionExpiredOverlay";
import TrainerCenterAccessNotice from "@/components/trainer/TrainerCenterAccessNotice";
import TrainerUserSync from "@/components/trainer/TrainerUserSync";
import {AUTH_GUARDS} from "@/lib/util/constants";

// 다크 모드에서 PC 양옆(앱 폭 밖)과 스크롤바도 어둡게 그리도록 브라우저에 밝은, 어두운 화면을 모두 지원한다고 알린다
export const viewport = {
    colorScheme: 'light dark',
};

// 탭 제목은 트레이너앱 이름(capacitor.config.ts 의 appName)이고, 화면이 제목을 정하면 그 뒤에 이 이름을 붙인다
// default 로 두면 루트 layout 의 틀(%s - PROT)이 붙어서 absolute 로 둔다
const TRAINER_APP_NAME = 'PROT 트레이너';
export const metadata = {
    title: {absolute: TRAINER_APP_NAME, template: `%s - ${TRAINER_APP_NAME}`},
};

// 트레이너앱(웹뷰). 회원앱 경로와 겹치지 않게 /trainer 아래에 둔다. 기본값 초기화는 Tailwind preflight 가 한다
// 트레이너 API 가 응답 없이 실패하면 보던 화면 위에 네트워크오류 화면을 띄운다 (NetworkErrorOverlay, 회원앱과 같은 화면)
// 저장된 트레이너 내 정보는 서버 값으로 맞추고, 맞추기 전과 맞추는 동안은 센터 API 를 멈춘다 (TrainerUserSync 가 화면을 감싼다)
// 트레이너 API 가 401(로그인 만료)이면 보던 화면 위에 세션 만료 모달을 띄운다 (SessionExpiredOverlay, 회원앱과 같은 모달)
// 고르는 칸의 목록 시트는 화면 바로 뒤 AppSelectLayer 에 그려서 화면의 바텀시트 위, 아래 공용 모달 밑에 뜬다 (AppSelect)
// 알림, 확인은 브라우저 alert, confirm 대신 공용 모달로 띄운다 (DialogHost, lib/util/dialog)
// 안드로이드 기기 뒤로가기는 열린 시트, 모달, 메뉴를 먼저 닫고, 없으면 이전 화면으로 간다 (AppBackButton, 회원앱과 같다)
// 로그인한 채로 앱을 열면 기기 푸시 토큰을 등록하고, 푸시를 누르면 그 알림의 화면으로 간다 (AppPushNotifications, 회원앱과 같다)
//   다른 근무 센터 화면으로 가는 푸시는 그 센터를 고른 뒤 가서, 센터 고르기가 내 정보 맞추기를 기다리게 TrainerUserSync 안에 둔다
// 로그인한 동안 웹소켓으로 새 메시지 알림을 받아 대화, 대화 목록, 홈 메시지 점을 다시 받는다 (AppRealtimeMessages, 회원앱과 같다)
// 로그인한 채로 쓰는 동안 하루에 한 번 새 30일 토큰을 받아, 30일 동안 쓰지 않았을 때만 다시 로그인한다 (AppTokenRenewal, 회원앱과 같다)
// 앱을 켤 때 뜬 네이티브 스플래시를 첫 화면을 그린 뒤 닫는다 (AppSplashScreen, 회원앱과 같다)
// 마이의 화면 모드로 라이트나 다크를 골라 두었으면 앱을 켤 때 상태바 아이콘 색을 그 모드에 맞춘다 (AppSystemBars, 회원앱과 같다)
export default function TrainerLayout({children}) {
    return (
        <AppFrame>
            <TrainerUserSync>
                {children}
                <AppPushNotifications guard="trainer"/>
                <TrainerCenterAccessNotice/>
            </TrainerUserSync>
            <AppSelectLayer/>
            <NetworkErrorOverlay homePath={AUTH_GUARDS.trainer.homePath}/>
            <SessionExpiredOverlay/>
            <DialogHost/>
            <AppBackButton/>
            <AppRealtimeMessages guard="trainer"/>
            <AppTokenRenewal guard="trainer"/>
            <AppSplashScreen/>
            <AppSystemBars/>
        </AppFrame>
    );
}
