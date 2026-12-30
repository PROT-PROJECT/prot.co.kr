import {Suspense} from "react";
import BackButton from "@/components/app/BackButton";
import LessonConfirmationBoard from "@/components/trainer/LessonConfirmationBoard";

export default function Page() {
    return (
        <div className="-mt-[env(safe-area-inset-top)] -mb-[env(safe-area-inset-bottom)] min-h-screen pt-[env(safe-area-inset-top)] pb-[calc(13px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-secondary)]">
            <div aria-hidden="true" className="sticky top-[var(--vv-top,0px)] z-[16] -mt-[env(safe-area-inset-top)] h-[env(safe-area-inset-top)] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-secondary)]"/>
            <header className="relative pt-[15px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage"/>
                <h1 className="pointer-events-none absolute top-[12.15px] right-0 left-[2.62px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">수업 확인 현황</h1>
            </header>

            <main>
                {/* ?lesson_id= 를 읽어(useSearchParams) Suspense 로 감싼다 */}
                <Suspense>
                    <LessonConfirmationBoard/>
                </Suspense>
            </main>
        </div>
    );
}
