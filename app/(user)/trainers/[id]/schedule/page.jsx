import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import {secondaryButtonClassName} from "@/components/app/commonClassNames";
import TrainerWeekSchedule from "@/components/user/TrainerWeekSchedule";

export default async function Page(props) {
    const params = await props.params;
    return (
        <div className="pb-[123.41px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px]">
                <BackButton className="-ml-[0.19px]" fallbackHref={`/trainers/${params.id}/booking/schedule`}/>
                <h1 className="relative -top-[0.67px] -left-[0.69px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">트레이너 시간표</h1>
                <Link href="/pt/requests" className={`relative -my-[7px] -mr-[4px] h-[36px] justify-self-end touch-target text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${secondaryButtonClassName}`}>예약 관리</Link>
            </header>

            <main>
                <TrainerWeekSchedule trainerId={params.id}/>
            </main>

            <div className="pointer-events-none fixed inset-x-0 bottom-[0.74px] mx-auto h-[calc(114.67px+env(safe-area-inset-bottom))] max-w-[var(--app-max-width)] bg-linear-to-t from-[#f6f6f6] from-60% to-[rgba(246,246,246,0)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]"/>
        </div>
    );
}
