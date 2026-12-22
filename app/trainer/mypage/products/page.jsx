import BackButton from "@/components/app/BackButton";
import ProductBoard from "@/components/trainer/ProductBoard";

// 트레이너앱 PT 상품 관리. Figma PT 상품관리(1:8856), 다크(31:31412) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 들어오는 연결: 마이(1:8441)의 PT 상품 관리 행
// 뒤로가기는 Figma 연결이 없어 돌아갈 기록이 없으면 마이로 간다
// 상품 목록과 상품 등록하기, 수정하기가 띄우는 상품 등록(1:15072), 수정(1:15020) 모달은 ProductBoard 가 PT 상품 API 로 그린다
export default function Page() {
    return (
        // Figma 는 상품 목록이 짧아 아래가 비어 있다. 탭바, 고정 버튼이 없는 화면이라 끝까지 스크롤했을 때 마지막 버튼 아래 24px 만 비운다
        <div className="pb-[24px]">
            {/* 뒤로가기는 Figma 24px 아이콘 자리(x 18, y 14.01) 가운데에 22px 공용 버튼 가운데를 맞춘다. 제목은 화면 가운데보다 0.63px 왼쪽에 있다 */}
            <header className="relative pt-[15.01px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage"/>
                <h1 className="pointer-events-none absolute top-[12.14px] right-[1.26px] left-0 text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PT 상품 관리</h1>
            </header>

            <main className="mr-[19.997px] ml-[20px]">
                <ProductBoard/>
            </main>
        </div>
    );
}
