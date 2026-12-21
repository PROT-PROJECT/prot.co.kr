import PhoneAuthTitle from "@/components/app/PhoneAuthTitle";
import TrainerSignInForm from "@/components/trainer/TrainerSignInForm";

export default function Page() {
    return (
        <div className="px-[24px] pt-[62px] pb-[100px]">
            <main>
                <PhoneAuthTitle
                    title={<>휴대폰 번호로<br/>로그인</>}
                    description={<>본인 인증을 위해 가입한 번호를 입력해 주세요.<br/>SMS로 인증 코드를 보내드려요.</>}
                />

                <TrainerSignInForm/>
            </main>
        </div>
    );
}
