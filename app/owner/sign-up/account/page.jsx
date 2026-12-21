import AuthShell from "@/components/owner/AuthShell";
import SignUpHero from "@/components/owner/SignUpHero";
import SignUpSteps from "@/components/owner/SignUpSteps";
import SignUpAccountForm from "@/components/owner/SignUpAccountForm";
import {authDescriptionClassName, authSignUpTitleClassName} from "@/components/owner/authClassNames";

export default function Page() {
    return (
        <AuthShell
            hero={<SignUpHero/>}
            heroClassName="pt-[25.53px]"
            formAreaClassName="py-[24px] pl-[40px]"
            formClassName="max-w-[480px]"
        >
            <SignUpSteps currentStep={2}/>
            <h1 className={`mt-[28px] ${authSignUpTitleClassName}`}>계정을 만들어 주세요</h1>
            <p className={`mt-[11px] ${authDescriptionClassName}`}>
                가입 후 발급되는 헬스장 코드와 이 비밀번호로 로그인해요.
            </p>
            <SignUpAccountForm/>
        </AuthShell>
    );
}
