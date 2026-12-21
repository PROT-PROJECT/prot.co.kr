import {Suspense} from "react";
import UserTabBar from "@/components/user/UserTabBar";
import CurrentCenterDetail from "@/components/user/CurrentCenterDetail";
import NewsNoticeBoard from "@/components/app/NewsNoticeBoard";
import NewsSearch, {NewsSearchButton} from "@/components/app/NewsSearch";

export default function Page() {
    return (
        <div className="pb-[128px]">
            <header className="flex items-start gap-[42px] pt-[12px] pr-[28px] pl-[20px]">
                <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px]">
                    <h1 className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">헬스장 소식</h1>
                    <CurrentCenterDetail/>
                </div>
                <Suspense fallback={<NewsSearchButton className="mt-[10px]"/>}>
                    <NewsSearch variant="user" className="mt-[10px]"/>
                </Suspense>
            </header>

            <Suspense fallback={null}>
                <NewsNoticeBoard variant="user"/>
            </Suspense>

            <UserTabBar selectedTabKey="news"/>
        </div>
    );
}
