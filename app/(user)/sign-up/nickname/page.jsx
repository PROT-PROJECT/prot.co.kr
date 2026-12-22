import NicknameForm from "@/components/user/NicknameForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

// 회원앱 가입 흐름의 닉네임 작성. Figma 닉네임작성(1:4195), 다크(31:21888) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 닉네임 입력과 프로티 시작하기 버튼은 NicknameForm 이 그린다
// 회원앱 페이지 어디에서도 이 화면으로 들어오는 Figma 연결이 없어, 회원가입을 마치면 이 화면으로 온다 (SignUpForm). 뒤로가기는 기록이 있을 때만 이전 화면으로 돌아간다
export default function Page() {
    return (
        // 아래 고정 버튼 띠(90px)에 마지막 입력칸이 가리지 않게 띠 높이만큼 비운다
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="닉네임 작성"/>

            <main>
                <SignUpStepTitle description="닉네임은 프로필에서 언제든 바꿀 수 있어요">
                    회원님을<br/>
                    어떻게 부를까요?
                </SignUpStepTitle>

                <NicknameForm/>
            </main>
        </div>
    );
}
