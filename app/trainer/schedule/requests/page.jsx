import BackButton from "@/components/app/BackButton";
import BookingRequestList from "@/components/trainer/BookingRequestList";

export default function Page() {
    return (
        <div>
            <header className="relative pt-[15.01px] pl-[19px]">
                <BackButton fallbackHref="/trainer/schedule"/>
                <h1 className="pointer-events-none absolute top-[12.14px] right-0 left-0 text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">수업 예약 승인</h1>
            </header>

            <BookingRequestList/>
        </div>
    );
}
