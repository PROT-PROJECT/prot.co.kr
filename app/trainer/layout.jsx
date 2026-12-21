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
import TrainerUserSync from "@/components/trainer/TrainerUserSync";
import {AUTH_GUARDS} from "@/lib/util/constants";

export const viewport = {
    colorScheme: 'light dark',
};

const TRAINER_APP_NAME = 'PROT 트레이너';
export const metadata = {
    title: {absolute: TRAINER_APP_NAME, template: `%s - ${TRAINER_APP_NAME}`},
};

export default function TrainerLayout({children}) {
    return (
        <AppFrame>
            <TrainerUserSync>
                {children}
                <AppPushNotifications guard="trainer"/>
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
