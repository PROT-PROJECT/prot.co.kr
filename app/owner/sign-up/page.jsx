import AuthShell from "@/components/owner/AuthShell";
import SignUpHero from "@/components/owner/SignUpHero";
import SignUpSteps from "@/components/owner/SignUpSteps";
import SignUpGymForm from "@/components/owner/SignUpGymForm";
import {authDescriptionClassName, authSignUpTitleClassName} from "@/components/owner/authClassNames";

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
