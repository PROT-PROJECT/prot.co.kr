import BackButton from "@/components/app/BackButton";
import InquiryHistoryList from "@/components/user/InquiryHistoryList";
import InquirySummary from "@/components/user/InquirySummary";

// 회원앱 문의내역. Figma 문의내역(1:5440), 다크(31:26141) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 문의/건의(1:5379)로 간다
// 숫자 칸은 InquirySummary(GET /api/inquiries/summary), 카드 목록은 InquiryHistoryList(GET /api/inquiries)가 그린다 (14)
// Figma 는 마지막 카드 아래 끝이 스크롤 영역 아래 끝과 같아서 아래 여백을 두지 않는다 (끝까지 스크롤하면 마지막 카드가 화면 아래 끝에 붙는다)
export default function Page() {
    return (
        <div>
            {/* Figma 뒤로가기 상자(24px) 가운데에 22px 아이콘을 둔다 */}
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
