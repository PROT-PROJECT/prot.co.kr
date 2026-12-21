import Link from "next/link";
import LogoutMenuButton from "@/components/app/LogoutMenuButton";
import MenuRowContent from "@/components/app/MenuRowContent";
import MypageHeaderIcons from "@/components/app/MypageHeaderIcons";
import SupportMenuButton from "@/components/app/SupportMenuButton";
import {menuRowClassName} from "@/components/app/commonClassNames";
import {TrainerMessageDot, TrainerNotificationDot} from "@/components/trainer/TrainerHomeDots";
import TrainerMypageMenuList from "@/components/trainer/TrainerMypageMenuList";
import TrainerMypageProfileCard from "@/components/trainer/TrainerMypageProfileCard";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import TrainerWithdrawButton from "@/components/trainer/TrainerWithdrawButton";
import {TRAINER_POLICY_PATH} from "@/lib/util/constants";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function Page() {
    return (
        <div className="pb-[120px]">
            <header className="flex items-start justify-between px-[20px] pt-[9px]">
                <h1 className={`font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>마이</h1>
                <MypageHeaderIcons messagesHref="/trainer/messages" notificationsHref="/trainer/notifications" MessageDot={TrainerMessageDot} NotificationDot={TrainerNotificationDot}/>
            </header>

            <main className="px-[20px]">
                <TrainerMypageProfileCard/>

                <h2 className={`mt-[26.56px] ml-[8px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>관리</h2>
                <TrainerMypageMenuList/>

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
