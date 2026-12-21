import TrainerCodeForm from "@/components/user/TrainerCodeForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";

export default function Page() {
    return (
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="트레이너 추가하기"/>

            <main>
                <SignUpStepTitle description="트레이너가 공유한 헬스장 코드를 입력해주세요.">
                    공유받은 코드를<br/>
                    입력해주세요!
                </SignUpStepTitle>

                <TrainerCodeForm/>
            </main>
        </div>
    );
}
