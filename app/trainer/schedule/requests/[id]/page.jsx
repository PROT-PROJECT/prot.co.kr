import BackButton from "@/components/app/BackButton";
import TrainerBookingApproval from "@/components/trainer/TrainerBookingApproval";

export default async function Page(props) {
    const params = await props.params;
    return (
        <div>
            <header className="relative pt-[15px] pl-[19px]">
                <BackButton fallbackHref="/trainer/schedule/requests"/>
                <h1 className="pointer-events-none absolute inset-x-0 top-[12px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">수업 예약 승인</h1>
            </header>

            <TrainerBookingApproval bookingId={params.id}/>
        </div>
    );
}
