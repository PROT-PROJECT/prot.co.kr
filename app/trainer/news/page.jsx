import {Suspense} from "react";
import {NewsSearchButton} from "@/components/app/NewsSearch";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import TrainerNewsBoard from "@/components/trainer/TrainerNewsBoard";
import TrainerNewsCenterName from "@/components/trainer/TrainerNewsCenterName";
import TrainerNewsSearch from "@/components/trainer/TrainerNewsSearch";

export default function Page() {
    return (
        <div className="pb-[128px]">
            <header className="flex items-start gap-[44px] pt-[9px] pr-[26px] pb-[6px] pl-[20px]">
                <div className="min-w-0 flex-1">
                    <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">헬스장 소식</h1>
                    <TrainerNewsCenterName/>
                </div>
                <Suspense fallback={<NewsSearchButton className="mt-[13.11px]"/>}>
                    <TrainerNewsSearch className="mt-[13.11px]"/>
                </Suspense>
            </header>

            <Suspense fallback={null}>
                <TrainerNewsBoard/>
            </Suspense>

            <TrainerTabBar selectedTabKey="news"/>
        </div>
    );
}
