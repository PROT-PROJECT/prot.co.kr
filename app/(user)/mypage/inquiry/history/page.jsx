import BackButton from "@/components/app/BackButton";
import InquiryHistoryList from "@/components/user/InquiryHistoryList";
import InquirySummary from "@/components/user/InquirySummary";

export default function Page() {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.143px]">
                <BackButton fallbackHref="/mypage/inquiry" className="mt-[2.857px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">문의 내역</h1>
            </header>

            <main className="px-[20px]">
                <InquirySummary/>
                <InquiryHistoryList/>
            </main>
        </div>
    );
}
