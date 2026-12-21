import {redirect} from "next/navigation";
import BackButton from "@/components/app/BackButton";
import BookingScheduleForm from "@/components/user/BookingScheduleForm";

const getChoiceParams = (searchParams) => (searchParams.pt_product_id ? {pt_product_id: Number(searchParams.pt_product_id)} : null);

const getPaymentReturn = (searchParams) => {
    if (searchParams.payment_result === 'success') {
        return {isSuccess: true, paymentKey: searchParams.paymentKey, orderId: searchParams.orderId, amount: Number(searchParams.amount)};
    }

    if (searchParams.payment_result === 'fail') {
        return {isSuccess: false, code: searchParams.code, message: searchParams.message};
    }

    return null;
};

export default async function Page(props) {
    const searchParams = await props.searchParams;
    const params = await props.params;
    const choiceParams = getChoiceParams(searchParams);

    if (choiceParams === null) redirect(`/trainers/${params.id}/booking`);

    return (
        <div className="pb-[130.67px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref={`/trainers/${params.id}/booking`}/>
                <h1 className="relative -top-[0.67px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">예약하기</h1>
            </header>

            <main>
                <BookingScheduleForm trainerId={params.id} choiceParams={choiceParams} paymentReturn={getPaymentReturn(searchParams)}/>
            </main>
        </div>
    );
}
