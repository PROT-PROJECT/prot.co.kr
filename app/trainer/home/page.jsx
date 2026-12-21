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

export default function Page() {
    return (
        <div className="pb-[120px]">
            <h1 className="sr-only">홈</h1>
            <header className="flex items-start justify-between gap-[12px] pt-[11.89px] pr-[17.81px] pl-[20px]">
                <TrainerCenterSelect className="mt-[1.11px]"/>
                <div className="flex flex-none items-start gap-[8px]">
                    <Link href="/trainer/messages" aria-label="메시지" className="relative mt-[1px] block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[10px] before:-right-[4px]">
                        <MessageIcon className={`size-[24px] ${primaryTextClassName}`}/>
                        <TrainerMessageDot className="top-[1px] left-[20px]"/>
                    </Link>
                    <Link href="/trainer/notifications" className="relative block size-[24px] cursor-pointer before:absolute before:-inset-y-[10px] before:-left-[4px] before:-right-[10px]">
                        <ThemeImg src="/images/user-home/icon_bell.svg" darkSrc="/images/user-home/icon_bell_dark.svg" width={24} height={24} alt="알림"/>
                        <TrainerNotificationDot className="top-[2px] right-[2px]"/>
                    </Link>
                </div>
            </header>

            <main>
                <div className="mt-[12px]">
                    <TrainerNextLessonCard/>
                </div>

                <TrainerHomeSummary/>

                <TrainerTodaySchedule/>
            </main>

            <TrainerTabBar selectedTabKey="home"/>
        </div>
    );
}
