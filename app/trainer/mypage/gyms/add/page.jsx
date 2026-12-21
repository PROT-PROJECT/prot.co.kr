import CenterSelectForm from "@/components/app/CenterSelectForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

export default function Page() {
    return (
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 추가하기" fallbackHref="/trainer/mypage/gyms"/>

            <main>
                <SignUpStepTitle description="센터를 선택한 뒤 초대 코드를 입력하세요.">
                    어느 헬스장에서<br/>
                    근무 중이신가요?
                </SignUpStepTitle>

                <CenterSelectForm variant="trainer"/>
            </main>
        </div>
    );
}
