import BackButton from "@/components/app/BackButton";
import PhoneAuthTitle from "@/components/app/PhoneAuthTitle";
import SignInForm from "@/components/user/SignInForm";
import {ONBOARDING_PATH} from "@/lib/util/constants";

// 회원앱 로그인 (기존 회원). Figma 로그인 · 기존 회원 프레임(1:4790), 다크(31:21582) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 입력, 안내 카드, 인증번호 받기 버튼은 SignInForm 이 그린다
// 샘플 기본틀의 로그인 화면(/login)과 겹치지 않게 /sign-in 에 두었다. 샘플 로그인 화면은 12-11 에 지웠다
export default function Page() {
    return (
        // 화면 아래 고정 버튼(아래 24px, 높이 52px)에 안내 카드가 가리지 않게 버튼 자리와 24px 를 비운다. Figma 빈 공간(427.66px)을 그대로 두면 낮은 화면에서 빈 곳을 스크롤하게 된다
        <div className="px-[24px] pt-[8px] pb-[100px]">
            <header className="flex h-[36px] items-center">
                {/* Figma 에 연결이 없어서 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 첫 화면의 온보딩(1:3691, /)으로 간다 */}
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
