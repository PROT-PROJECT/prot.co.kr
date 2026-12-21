import {Suspense} from "react";
import BackButton from "@/components/app/BackButton";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import AllScheduleBoard from "@/components/trainer/AllScheduleBoard";

export default function Page() {
    return (
        <div className="pb-[128px]">
            <header className="relative pt-[15px] pl-[19px]">
                <BackButton fallbackHref="/trainer/schedule"/>
                <h1 className="pointer-events-none absolute top-[12.14px] right-0 left-[2.64px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">전체 일정</h1>
            </header>

            <Suspense fallback={null}>
                <AllScheduleBoard/>
            </Suspense>

            <TrainerTabBar selectedTabKey="schedule"/>
        </div>
    );
}
