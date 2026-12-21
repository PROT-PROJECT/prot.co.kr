'use client';

import {useRouter} from "next/navigation";
import {useForm} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CodeInputGroup, {codeDefaultValues, isCodeComplete} from "@/components/app/CodeInputGroup";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";
import trainerUsersApi from "@/lib/api/trainerUsersApi";

const submitButtonClassName = 'flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

export default function TrainerCodeForm() {
    const form = useForm({defaultValues: codeDefaultValues});
    const codes = form.watch('codes');
    const queryClient = useQueryClient();
    const router = useRouter();

    const registerMutation = useMutation({
        mutationFn: (trainerCode) => trainerUsersApi.store({trainer_code: trainerCode}),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['trainers']});
            router.replace('/home');
        },
    });

    const isRegistering = registerMutation.isPending || registerMutation.isSuccess;
    const isDisabled = !isCodeComplete(codes) || isRegistering;

    const registerTrainer = (trainerCode) => {
        if (isRegistering) return;
        registerMutation.mutate(trainerCode);
    };

    return (
        <form onSubmit={form.handleSubmit(() => registerTrainer(codes.join('')))}>
            <CodeInputGroup form={form} onComplete={registerTrainer}/>

            <div className={`px-[24px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                <button type="submit" disabled={isDisabled} className={isDisabled ? `h-[52px] w-full ${disabledPrimaryButtonClassName} ${labelClassName}` : submitButtonClassName}>
                    트레이너 등록하기
                </button>
            </div>
        </form>
    );
}
