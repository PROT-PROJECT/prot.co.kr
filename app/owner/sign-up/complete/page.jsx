import AuthShell from "@/components/owner/AuthShell";
import SignUpHero from "@/components/owner/SignUpHero";
import SignUpSteps from "@/components/owner/SignUpSteps";
import SignUpCompleteSummary from "@/components/owner/SignUpCompleteSummary";
import SignUpShareButton from "@/components/owner/SignUpShareButton";
import SignUpStartLink from "@/components/owner/SignUpStartLink";

// 대표 웹 센터 가입 코드 발급 완료. Figma 센터 가입 · 코드 발급 완료(1:14519, 다크 31:32322)
// 센터 가입 계정 만들기(2단계, /owner/sign-up/account)의 가입 완료에서 가입 응답으로 로그인한 뒤 들어온다 (로그인해야 열린다, AUTH_GUARDS.owner)
// 세로: 입력 묶음은 가운데 정렬 자리다 (높이 960 기준). 소개 글은 센터 가입과 같은 자리로 통일했다 (SignUpHero)
// 헬스장 이름, 가입 코드, 발급일은 로그인한 대표의 지금 센터 값이다 (SignUpCompleteSummary)
// Figma 아래 두 버튼은 폭이 233.67px, 236.33px 로 달라 그 비율대로 나눈다

export default function Page() {
    return (
        <AuthShell
            hero={<SignUpHero/>}
            heroClassName="pt-[25.53px]"
            formAreaClassName="py-[24px] pl-[40px]"
            formClassName="max-w-[480px]"
        >
            <SignUpSteps currentStep={3}/>
            <SignUpCompleteSummary/>

            <div className="mt-[27.77px] grid grid-cols-[233.67fr_236.33fr] gap-[10px]">
                {/* PROT / Controls (Kind=Share). Figma 연결이 없어 트레이너에게 보낼 안내 문구와 헬스장 가입 코드를 복사한다 (SignUpShareButton) */}
                <SignUpShareButton/>
                {/* PROT / Controls (Kind=Continue). 이용요금을 결제해야 하는 센터는 대시보드 대신 요금 결제 화면으로 간다 (SignUpStartLink) */}
                <SignUpStartLink/>
            </div>
        </AuthShell>
    );
}
