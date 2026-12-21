import NicknameForm from "@/components/user/NicknameForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

export default function Page() {
    return (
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
