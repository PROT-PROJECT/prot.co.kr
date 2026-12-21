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

export const viewport = {
    colorScheme: 'light dark',
};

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
