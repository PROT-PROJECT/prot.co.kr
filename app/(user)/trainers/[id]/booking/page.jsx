import BackButton from "@/components/app/BackButton";
import BookingOptionForm from "@/components/user/BookingOptionForm";

export default async function Page(props) {
    const params = await props.params;
    return (
        <div className="pb-[114.67px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref={`/trainers/${params.id}`}/>
                <h1 className="relative -top-[0.67px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">예약하기</h1>
            </header>

            <main className="px-[20px]">
                <h2 className="mt-[9px] font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">어떤 시간으로 예약할까요?</h2>
                <p className="mt-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">PT 상품을 먼저 골라주세요.</p>
                <BookingOptionForm trainerId={params.id}/>
            </main>
        </div>
    );
}
