import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import InquiryForm from "@/components/user/InquiryForm";

export default function Page() {
    return (
        <div>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[17.21px] pt-[12.143px]">
                <BackButton fallbackHref="/mypage" className="mt-[2.853px] ml-[1.78px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">문의하기</h1>
                <Link href="/mypage/inquiry/history" className="relative mt-[3.572px] justify-self-end font-bold touch-target whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">내역</Link>
            </header>

            <InquiryForm/>
        </div>
    );
}
