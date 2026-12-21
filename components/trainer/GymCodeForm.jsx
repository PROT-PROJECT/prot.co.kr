'use client';

import {useForm} from "react-hook-form";
import CodeInputGroup, {codeDefaultValues, isCodeComplete} from "@/components/app/CodeInputGroup";
import Skeleton from "@/components/app/Skeleton";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelLargeClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import useAddTrainerCenterMutation from "@/hooks/useAddTrainerCenterMutation";
import useCenterQuery from "@/hooks/useCenterQuery";
import useGoBack from "@/hooks/useGoBack";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";

const continueButtonClassName = 'flex cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(106,106,106,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

export default function GymCodeForm({centerId}) {
    const form = useForm({defaultValues: codeDefaultValues});
    const codes = form.watch('codes');
    const centerQuery = useCenterQuery(centerId);
    const goBackToSearch = useGoBack(TRAINER_GYM_ADD_PATH);

    const addMutation = useAddTrainerCenterMutation('/trainer/mypage/gyms', TRAINER_GYM_ADD_PATH);
    const isAdding = addMutation.isPending || addMutation.isSuccess;
    const isAddDisabled = !isCodeComplete(codes) || isAdding;

    const addCenter = (code) => {
        if (isAdding) return;
        addMutation.mutate({code, center_id: centerId});
    };

    if (centerQuery.isError) throw centerQuery.error;

    const description = centerQuery.isPending ? (
        <span aria-busy="true" className="block">
            <Skeleton as="span" className="my-[3px] block h-[14px] w-[240px] max-w-full rounded-[4px]"/>
        </span>
    ) : (
        <>코드가 일치하면 <strong className="font-semibold wrap-anywhere text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{centerQuery.data.name}</strong>에 바로 등록돼요.</>
    );

    return (
        <>
            <SignUpStepTitle description={description}>
                트레이너 초대 코드를<br/>
                입력해 주세요
            </SignUpStepTitle>

            <CodeInputGroup form={form} label="헬스장 가입 코드" onComplete={addCenter}/>

            <div className={`grid grid-cols-[143.28fr_198.72fr] gap-[8px] px-[20px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="button" onClick={goBackToSearch} className={`h-[52px] min-w-0 ${secondaryButtonClassName} ${labelLargeClassName}`}>센터 찾기</button>
                <button type="button" onClick={() => addCenter(codes.join(''))} disabled={isAddDisabled} className={`h-[52px] min-w-0 ${isAddDisabled ? disabledPrimaryButtonClassName : continueButtonClassName} ${labelLargeClassName}`}>
                    센터에 등록
                </button>
            </div>
        </>
    );
}
