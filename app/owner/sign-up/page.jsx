import AuthShell from "@/components/owner/AuthShell";
import SignUpHero from "@/components/owner/SignUpHero";
import SignUpSteps from "@/components/owner/SignUpSteps";
import SignUpGymForm from "@/components/owner/SignUpGymForm";
import {authDescriptionClassName, authSignUpTitleClassName} from "@/components/owner/authClassNames";

// 대표 웹 센터 가입 헬스장 정보. Figma 센터 가입 · 헬스장 정보(1:14450, 다크 31:32253)
// 로그인 화면의 가입하기(1:14445)에서 들어오고, 다음으로를 누르면 계정 만들기(2단계, /owner/sign-up/account)로 간다. 2단계는 Figma 에 없어 새로 만든 화면이다
// 세로: 소개 글은 가운데보다 12.76px 아래, 입력 묶음은 가운데보다 1px 아래에 있다 (높이 960 기준)
// 소개 글의 추가 지점 안내는 Figma '[설정]에서' 대신 지점 추가가 있는 '왼쪽 메뉴의 현재 헬스장에서' 로 쓴다 (사용자 결정 12-11, 정해야할것 대표-2)

export default function Page() {
    return (
        <AuthShell
            hero={<SignUpHero/>}
            heroClassName="pt-[25.53px]"
            formAreaClassName="pt-[25.99px] pb-[24px] pl-[40px]"
            formClassName="max-w-[480px]"
        >
            <SignUpSteps currentStep={1}/>
            <h1 className={`mt-[28px] ${authSignUpTitleClassName}`}>헬스장 정보를 알려주세요</h1>
            <p className={`mt-[11px] ${authDescriptionClassName}`}>
                대표님이 운영하시는 헬스장 한 곳을 등록합니다. 추가 지점은 가입 후 왼쪽 메뉴의 현재 헬스장에서 늘릴 수 있어요.
            </p>
            <SignUpGymForm/>
        </AuthShell>
    );
}
