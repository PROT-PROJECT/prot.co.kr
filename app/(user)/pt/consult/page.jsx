import BackButton from "@/components/app/BackButton";
import ConsultForm from "@/components/user/ConsultForm";
import ConsultGymCard from "@/components/user/ConsultGymCard";

export default function Page() {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[10.33px]">
                <BackButton fallbackHref="/pt" className="mt-[1.67px]"/>
                <h1 className="relative -left-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">상담 신청</h1>
            </header>

            <ConsultGymCard className="mx-[20px] mt-[17.67px]"/>

            <ConsultForm/>
        </div>
    );
}
