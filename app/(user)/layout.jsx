import "@/public/css/tailwind.css";
import "@/public/css/prot-tokens.css";
import AppBackButton from "@/components/app/AppBackButton";
import AppFrame from "@/components/app/AppFrame";
import {AppSelectLayer} from "@/components/app/AppSelect";
import AppPushNotifications from "@/components/app/AppPushNotifications";
import AppRealtimeMessages from "@/components/app/AppRealtimeMessages";
import AppResumeRefetch from "@/components/app/AppResumeRefetch";
import AppSplashScreen from "@/components/app/AppSplashScreen";
import AppSystemBars from "@/components/app/AppSystemBars";
import AppTokenRenewal from "@/components/app/AppTokenRenewal";
import DialogHost from "@/components/app/DialogHost";
import NetworkErrorOverlay from "@/components/app/NetworkErrorOverlay";
import SessionExpiredOverlay from "@/components/app/SessionExpiredOverlay";
import AppBeaconCheckIn from "@/components/user/AppBeaconCheckIn";
import AppFirstLaunch from "@/components/user/AppFirstLaunch";
import CenterGuard from "@/components/user/CenterGuard";

// 다크 모드에서 PC 양옆(앱 폭 밖)과 스크롤바도 어둡게 그리도록 브라우저에 밝은, 어두운 화면을 모두 지원한다고 알린다
export const viewport = {
    colorScheme: 'light dark',
};

// 회원앱(웹뷰). 기본값 초기화는 Tailwind preflight 가 한다
// 회원 API 가 응답 없이 실패하면 보던 화면 위에 네트워크오류 화면을 띄운다 (NetworkErrorOverlay)
// 지금 센터가 있어야 하는 로그인 화면은 센터를 고르지 않은 회원을 센터 선택으로 보낸다 (CenterGuard)
// 회원 API 가 401(로그인 만료)이면 보던 화면 위에 세션 만료 모달을 띄운다 (SessionExpiredOverlay)
// 고르는 칸의 목록 시트는 화면 바로 뒤 AppSelectLayer 에 그려서 화면의 바텀시트 위, 아래 공용 모달 밑에 뜬다 (AppSelect)
// 알림, 확인은 브라우저 alert, confirm 대신 공용 모달로 띄운다 (DialogHost, lib/util/dialog)
// 안드로이드 기기 뒤로가기는 열린 시트, 모달, 메뉴를 먼저 닫고, 없으면 이전 화면으로 간다 (AppBackButton)
// 앱을 내렸다가 다시 열면 보던 화면의 데이터와 내 정보를 다시 받는다 (AppResumeRefetch)
// 로그인한 채로 앱을 열면 기기 푸시 토큰을 등록하고, 푸시를 누르면 그 알림의 화면으로 간다 (AppPushNotifications)
// 로그인한 동안 웹소켓으로 새 메시지 알림을 받아 대화, 대화 목록, 홈 메시지 점을 다시 받는다 (AppRealtimeMessages)
// 로그인한 채로 쓰는 동안 하루에 한 번 새 30일 토큰을 받아, 30일 동안 쓰지 않았을 때만 다시 로그인한다 (AppTokenRenewal)
// 앱을 켤 때 뜬 네이티브 스플래시를 첫 화면을 그린 뒤 닫는다. 첫 화면(/)의 웹 스플래쉬가 갈 화면을 정하는 동안은 Splash 가 닫는다 (AppSplashScreen)
// 마이의 화면 모드로 라이트나 다크를 골라 두었으면 앱을 켤 때 상태바 아이콘 색을 그 모드에 맞춘다 (AppSystemBars)
// 운동을 시작한 뒤 지금 센터 비콘을 감지해 체크인한다 (AppBeaconCheckIn)
export default function UserLayout({children}) {
    return (
        <AppFrame>
            <CenterGuard>{children}</CenterGuard>
            <AppSelectLayer/>
            <NetworkErrorOverlay/>
            <SessionExpiredOverlay/>
            <DialogHost/>
            <AppBackButton/>
            <AppResumeRefetch/>
            <AppPushNotifications guard="api"/>
            <AppRealtimeMessages guard="api"/>
            <AppTokenRenewal guard="api"/>
            <AppSplashScreen/>
            <AppSystemBars/>
            <AppBeaconCheckIn/>
            <AppFirstLaunch/>
        </AppFrame>
    );
}
