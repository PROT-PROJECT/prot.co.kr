import CenterSelectForm from "@/components/app/CenterSelectForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";
import UnavailableCenterNotice from "@/components/user/UnavailableCenterNotice";

export default function Page() {
    return (
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 선택" fallbackHref="/sign-up"/>

            <main>
                <UnavailableCenterNotice className="mt-[18px]"/>
                <SignUpStepTitle description="헬스장을 입력하여 등록하세요.">
                    어느 헬스장에서<br/>
                    운동 중이신가요?
                </SignUpStepTitle>

                <CenterSelectForm/>
            </main>
        </div>
    );
}
