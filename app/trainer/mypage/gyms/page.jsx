import Link from "next/link";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import {boldPrimaryButtonClassName, bottomFadeClassName, fixedBottomClassName, labelLargeClassName} from "@/components/app/commonClassNames";
import TrainerGymList from "@/components/trainer/TrainerGymList";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function Page() {
    return (
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 관리" fallbackHref="/trainer/mypage"/>

            <main>
                <h2 className={`mt-[34px] ml-[8px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>근무중인 헬스장</h2>

                <TrainerGymList/>
            </main>

            <div className={`px-[24px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <Link href={TRAINER_GYM_ADD_PATH} className={`h-[52px] w-full ${boldPrimaryButtonClassName} ${labelLargeClassName}`}>헬스장 추가하기</Link>
            </div>
        </div>
    );
}
