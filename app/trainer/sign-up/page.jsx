import BackButton from "@/components/app/BackButton";
import PhoneAuthTitle from "@/components/app/PhoneAuthTitle";
import TrainerSignUpForm from "@/components/trainer/TrainerSignUpForm";
import {AUTH_GUARDS} from "@/lib/util/constants";

// 트레이너앱 가입. Figma 에 트레이너 가입, 로그인 화면이 없어 회원가입(1:3717, /sign-up)과 같은 배치와 문구로 그린다 (정해야할것 00-2, 트레이너-1)
// 트레이너 로그인의 가입정보없음 모달 [회원가입] 으로 들어온다. 뒤로가기는 이전 화면으로, 기록이 없으면 트레이너 로그인으로 간다
// 입력, 약관 동의, 인증번호 받기 버튼은 TrainerSignUpForm 이 그린다
export default function Page() {
    return (
        // 회원가입과 같이 끝까지 스크롤했을 때 마지막 안내 카드가 인증번호 받기 버튼 위에 오게 비운다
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
