import BackButton from "@/components/app/BackButton";
import BookingOptionForm from "@/components/user/BookingOptionForm";

// 회원앱 예약(옵션). Figma 예약(옵션)_회원(1:7841), 다크(31:25015) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 상품 카드는 예약 옵션 API 로 그린다 (BookingOptionForm)
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 프로필확인_회원(1:7709, /trainers/{id})으로 간다
// Figma 헤더 오른쪽의 빈 span(1:7846)은 칠과 글자가 없어 보이지 않아서 넣지 않았다
export default async function Page(props) {
    const params = await props.params;
    return (
        // 하단 버튼 띠(114.67px)가 고정이라, 끝까지 스크롤했을 때 마지막 상품 카드가 띠에 가리지 않게 띠 높이만큼 비운다
        <div className="pb-[114.67px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref={`/trainers/${params.id}`}/>
                {/* 제목은 Figma 에서 뒤로가기 아이콘 가운데보다 0.67px 위에 있다 */}
                <h1 className="relative -top-[0.67px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">예약하기</h1>
            </header>

            <main className="px-[20px]">
                <h2 className="mt-[9px] font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">어떤 수업을 예약할까요?</h2>
                <p className="mt-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">수업을 선택한 후 날짜와 시간을 정해 주세요.</p>
                <BookingOptionForm trainerId={params.id}/>
            </main>
        </div>
    );
}
