import BackButton from "@/components/app/BackButton";
import PtBookingList from "@/components/user/PtBookingList";

export default function Page() {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[12.143px]">
                <BackButton fallbackHref="/pt" className="mt-[2.857px]"/>
                <h1 className="relative left-[1.31px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">신청 내역</h1>
            </header>

            <PtBookingList/>
        </div>
    );
}
