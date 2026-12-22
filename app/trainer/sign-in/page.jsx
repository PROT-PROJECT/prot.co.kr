import PhoneAuthTitle from "@/components/app/PhoneAuthTitle";
import TrainerSignInForm from "@/components/trainer/TrainerSignInForm";

// 트레이너앱 로그인. Figma 에 트레이너 가입, 로그인 화면이 없어 회원앱 로그인(1:4790, /sign-in)과 같은 배치와 문구로 그린다 (정해야할것 00-2, 트레이너-1)
// 트레이너앱은 이 화면에서 시작해 들어오는 화면이 없어서 뒤로가기를 두지 않는다. 제목은 회원앱 로그인에서 뒤로가기 줄(위 8px, 높이 36px)과 그 아래 18px 를 지난 자리에 둔다
// 입력, 안내 카드, 인증번호 받기 버튼은 TrainerSignInForm 이 그린다
export default function Page() {
    return (
        // 화면 아래 고정 버튼(아래 24px, 높이 52px)에 안내 카드가 가리지 않게 버튼 자리와 24px 를 비운다 (회원앱 로그인과 같다)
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
