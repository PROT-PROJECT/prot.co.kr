import BackButton from "@/components/app/BackButton";
import PhoneAuthTitle from "@/components/app/PhoneAuthTitle";
import TrainerSignUpForm from "@/components/trainer/TrainerSignUpForm";
import {AUTH_GUARDS} from "@/lib/util/constants";

export default function Page() {
    return (
        <div className="px-[24px] pt-[8px] pb-[131.64px]">
            <header className="flex h-[36px] items-center">
                <BackButton fallbackHref={AUTH_GUARDS.trainer.loginPath}/>
            </header>

            <main>
                <PhoneAuthTitle
                    title={<>휴대폰 번호로<br/>시작할게요</>}
                    description={<>본인 인증을 위해 사용 중인 번호를 입력해 주세요.<br/>SMS로 인증 코드를 보내드려요.</>}
                    className="mt-[18px]"
                />

                <TrainerSignUpForm/>
            </main>
        </div>
    );
}
