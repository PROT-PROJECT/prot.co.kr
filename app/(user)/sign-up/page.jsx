import BackButton from "@/components/app/BackButton";
import PhoneAuthTitle from "@/components/app/PhoneAuthTitle";
import SignUpForm from "@/components/user/SignUpForm";
import {ONBOARDING_PATH} from "@/lib/util/constants";

// 회원앱 회원가입 (이름, 휴대폰, 약관). Figma 회원가입 이름, 휴대폰, 약관 프레임(1:3717), 다크(31:21652) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 입력, 약관 동의, 인증번호 받기 버튼은 SignUpForm 이 그린다
export default function Page() {
    return (
        // Figma 프레임은 마지막 안내 카드 아래 131.64px 이 비어 있고 그 안에 인증번호 받기 버튼이 떠 있다. 끝까지 스크롤했을 때 같은 자리에 오게 비운다
        <div className="px-[24px] pt-[8px] pb-[131.64px]">
            <header className="flex h-[36px] items-center">
                {/* Figma 에 연결이 없어서 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 첫 화면의 온보딩(1:3691, /)으로 간다 */}
                <BackButton fallbackHref={ONBOARDING_PATH}/>
            </header>

            <main>
                <PhoneAuthTitle
                    title={<>휴대폰 번호로<br/>시작할게요</>}
                    description={<>본인 인증을 위해 사용 중인 번호를 입력해 주세요.<br/>SMS로 인증 코드를 보내드려요.</>}
                    className="mt-[18px]"
                />

                <SignUpForm/>
            </main>
        </div>
    );
}
