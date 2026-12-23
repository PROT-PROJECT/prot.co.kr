import {redirect} from "next/navigation";
import BackButton from "@/components/app/BackButton";
import BookingScheduleForm from "@/components/user/BookingScheduleForm";

// 회원앱 예약(일정). Figma 예약(일정)_회원(1:8162), 다크(31:24908) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 트레이너 카드와 날짜, 시간 칸은 API 로 그린다 (BookingScheduleForm). 고른 상품은 예약(옵션)이 주소로 넘긴 pt_product_id 다
// 고른 상품 없이 열면(주소로 바로 열거나 시간표의 뒤로가기가 돌아갈 기록이 없을 때) 상품을 먼저 고르게 예약(옵션)으로 보낸다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 예약(옵션)_회원(1:7841, /trainers/{id}/booking)으로 간다
// 시간표 보기는 시간표보기_회원(1:7437, /trainers/{id}/schedule)으로 간다
// Figma 는 날짜 선택부터 요청 사항까지를 안쪽 스크롤 영역(높이 522.99px)으로 그렸다. 문서 스크롤로 바꾼다

// 결제 상품은 토스페이먼츠 결제창이 결제 뒤 이 화면으로 돌려보낸다 (사용자 지시 11-30). 주소에 payment_result(success, fail)를 싣고, 토스가 그 뒤에 값을 붙인다
//   성공: paymentKey, orderId, amount (BookingScheduleForm 이 결제를 승인한다). 실패: code, message. 토스가 붙이는 이름이라 camelCase 그대로 읽는다

// 주소의 고른 상품을 slots, 예약 신청 API 에 보낼 값으로 바꾼다. 없으면 null
const getChoiceParams = (searchParams) => {
    if (searchParams.pt_product_id) return {pt_product_id: Number(searchParams.pt_product_id)};

    return searchParams.pt_ticket_id ? {pt_ticket_id: Number(searchParams.pt_ticket_id)} : null;
};

// 결제창에서 돌아온 결과. 결제창을 거치지 않고 열었으면 null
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
        // Figma 안쪽 스크롤 영역은 화면 아래 130.67px 위에서 끝난다 (하단 띠 114.67px 보다 16px 위). 끝까지 스크롤했을 때 같은 자리에 오게 비운다
        <div className="pb-[130.67px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref={`/trainers/${params.id}/booking`}/>
                {/* 제목은 Figma 에서 뒤로가기 아이콘 가운데보다 0.67px 위에 있다 */}
                <h1 className="relative -top-[0.67px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">예약하기</h1>
            </header>

            <main>
                <BookingScheduleForm trainerId={params.id} choiceParams={choiceParams} paymentReturn={getPaymentReturn(searchParams)}/>
            </main>
        </div>
    );
}
