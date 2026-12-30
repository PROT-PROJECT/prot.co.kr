import PhoneAuthTitle from "@/components/app/PhoneAuthTitle";
import TrainerSignInForm from "@/components/trainer/TrainerSignInForm";
import TrainerLoggedOutNotice from "@/components/trainer/TrainerLoggedOutNotice";
import {TrainerSignInBackButton, TrainerSocialLinkNotice} from "@/components/trainer/TrainerSocialLinkParts";

// 트레이너앱 로그인(휴대폰 번호). 회원앱 로그인(1:4790, /sign-in)과 같은 배치와 문구로 그린다
// 로그인 첫 화면(/trainer/login)에서 들어오고, 뒤로가기는 기록이 없으면 그 화면으로 간다
// 입력, 안내 카드, 인증번호 받기 버튼은 TrainerSignInForm 이 그린다
export default function Page() {
    return (
        // 화면 아래 고정 버튼(아래 24px, 높이 52px)에 안내 카드가 가리지 않게 버튼 자리와 24px 를 비운다 (회원앱 로그인과 같다)
        <div className="px-[24px] pt-[8px] pb-[100px]">
            <header className="flex h-[36px] items-center">
                <TrainerSignInBackButton/>
            </header>

            <main>
                <PhoneAuthTitle
                    title={<>휴대폰 번호로<br/>로그인</>}
                    description={<>본인 인증을 위해 가입한 번호를 입력해 주세요.<br/>SMS로 인증 코드를 보내드려요.</>}
                    className="mt-[18px]"
                />

                <TrainerSocialLinkNotice/>

                <TrainerSignInForm/>
                <TrainerLoggedOutNotice/>
            </main>
        </div>
    );
}
