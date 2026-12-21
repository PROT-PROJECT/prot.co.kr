import {redirect} from "next/navigation";
import GymCodeForm from "@/components/trainer/GymCodeForm";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";

export default async function Page(props) {
    const searchParams = await props.searchParams;
    if (!searchParams.center_id) redirect(TRAINER_GYM_ADD_PATH);

    return (
        <div className="px-[20px] pt-[20px] pb-[90px]">
            <SignUpStepHeader title="헬스장 추가하기" fallbackHref={TRAINER_GYM_ADD_PATH}/>

            <main>
                <GymCodeForm centerId={searchParams.center_id}/>
            </main>
        </div>
    );
}
