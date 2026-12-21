import CenterSelectForm from "@/components/app/CenterSelectForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

export default function Page() {
    return (
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 변경" fallbackHref="/mypage"/>

            <main>
                <SignUpStepTitle description="헬스장을 입력하여 등록하세요.">
                    어느 헬스장에서<br/>
                    운동 중이신가요?
                </SignUpStepTitle>

                <CenterSelectForm variant="userChange"/>
            </main>
        </div>
    );
}
