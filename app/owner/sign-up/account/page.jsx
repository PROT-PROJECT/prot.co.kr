import AuthShell from "@/components/owner/AuthShell";
import SignUpHero from "@/components/owner/SignUpHero";
import SignUpSteps from "@/components/owner/SignUpSteps";
import SignUpAccountForm from "@/components/owner/SignUpAccountForm";
import {authDescriptionClassName, authSignUpTitleClassName} from "@/components/owner/authClassNames";

// 대표 웹 센터 가입 2단계 계정 만들기. 센터 가입 헬스장 정보(/owner/sign-up)의 다음으로에서 들어오고, 가입 완료로 코드 발급 완료(/owner/sign-up/complete)에 간다
// Figma 01 · 로그인·센터 등록의 센터 가입 / 계정 만들기. 화면 틀, 소개 글, 단계 표시, 제목과 설명 자리는 1단계와 같다
// 입력 묶음은 1단계보다 길어서 세로 가운데 정렬로 둔다 (코드 발급 완료와 같은 여백). 이전 단계로는 기기 뒤로가기로 돌아간다
//   돌아간 1단계는 다음으로를 누를 때 저장한 입력값으로 시작한다 (sign-up/layout.jsx 의 SignUpDraftProvider)
export default function Page() {
    return (
        <AuthShell
            hero={<SignUpHero/>}
            heroClassName="pt-[25.53px]"
            formAreaClassName="py-[24px] pl-[40px]"
            formClassName="max-w-[480px]"
        >
            <SignUpSteps currentStep={2}/>
            <h1 className={`mt-[28px] ${authSignUpTitleClassName}`}>대표 계정을 만들어 주세요</h1>
            <p className={`mt-[11px] ${authDescriptionClassName}`}>
                발급받은 헬스장 코드와 여기서 정한 비밀번호로 로그인합니다.
            </p>
            <SignUpAccountForm/>
        </AuthShell>
    );
}
