import BackButton from "@/components/app/BackButton";
import PhoneAuthTitle from "@/components/app/PhoneAuthTitle";
import SignInForm from "@/components/user/SignInForm";
import {ONBOARDING_PATH} from "@/lib/util/constants";

export default function Page() {
    return (
        <div className="px-[24px] pt-[8px] pb-[100px]">
            <header className="flex h-[36px] items-center">
                <BackButton fallbackHref={ONBOARDING_PATH}/>
            </header>

            <main>
                <PhoneAuthTitle
                    title={<>휴대폰 번호로<br/>로그인</>}
                    description={<>본인 인증을 위해 가입한 번호를 입력해 주세요.<br/>SMS로 인증 코드를 보내드려요.</>}
                    className="mt-[18px]"
                />

                <SignInForm/>
            </main>
        </div>
    );
}
