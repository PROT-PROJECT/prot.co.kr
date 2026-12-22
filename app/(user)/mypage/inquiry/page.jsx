import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import InquiryForm from "@/components/user/InquiryForm";

// 회원앱 문의/건의. Figma 문의/건의(1:5379), 다크(31:26080) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 마이_회원(1:5194)으로 간다
// 내역은 문의내역(1:5440)으로 이동한다. 헬스장 카드(GET /api/inquiries/centers), 입력 영역, 헬스장변경 바텀시트, 접수하기(POST /api/inquiries), 문의 완료 모달은 InquiryForm 이 그린다 (14)
export default function Page() {
    return (
        <div>
            {/* 양옆 여백을 내역 쪽(17.21px)으로 맞춰 제목을 화면 가운데에 둔다. Figma 뒤로가기 상자(24px) 가운데에 22px 아이콘을 둔다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[17.21px] pt-[12.143px]">
                <BackButton fallbackHref="/mypage" className="mt-[2.853px] ml-[1.78px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">문의하기</h1>
                <Link href="/mypage/inquiry/history" className="relative mt-[3.572px] justify-self-end font-bold touch-target whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">내역</Link>
            </header>

            <InquiryForm/>
        </div>
    );
}
