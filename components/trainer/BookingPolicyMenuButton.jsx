'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import MenuRowContent from "@/components/app/MenuRowContent";
import SwitchTrack from "@/components/app/SwitchTrack";
import {menuRowClassName} from "@/components/app/commonClassNames";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import useTrainerProfileQuery, {trainerProfileQueryKey} from "@/hooks/useTrainerProfileQuery";
import trainerProfileApi from "@/lib/api/trainer/trainerProfileApi";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const policyItems = [
    {key: 'allows_booking_reschedule', title: '예약 시간 변경 허용', description: '예약 후 24시간 이내, 1회까지 가능해요.'},
];

export default function BookingPolicyMenuButton({label}) {
    const [isOpen, setIsOpen] = useState(false);
    const {data: profile} = useTrainerProfileQuery();

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} disabled={profile === undefined} className={`${menuRowClassName} disabled:cursor-default`}>
                <MenuRowContent label={label}/>
            </button>
            {profile !== undefined && <BookingPolicySheet isOpen={isOpen} onClose={() => setIsOpen(false)} trainerProfile={profile.trainer_profile}/>}
        </>
    );
}

function BookingPolicySheet({isOpen, onClose, trainerProfile}) {
    const itemIdPrefix = useId();
    const queryClient = useQueryClient();
    const [policy, setPolicy] = useState(null);

    const currentPolicy = policy ?? {allows_booking_reschedule: trainerProfile.allows_booking_reschedule};

    const close = () => {
        setPolicy(null);
        onClose();
    };

    const saveMutation = useMutation({
        mutationFn: () => trainerProfileApi.updateBookingPolicy(currentPolicy),
        onSuccess: () => {
            close();
            return queryClient.invalidateQueries({queryKey: trainerProfileQueryKey});
        },
    });

    const toggle = (key) => setPolicy({...currentPolicy, [key]: currentPolicy[key] === 1 ? 0 : 1});

    return (
        <TitledBottomSheet isOpen={isOpen} onClose={close} title="예약 변경 설정" description="확정된 수업에 적용할 예약 정책을 정해요. 예약 취소는 헬스장의 취소 기준을 따라요.">
            <ul className="flex flex-col gap-[10px] px-[22px] pt-[19px]">
                {policyItems.map(item => {
                    const isOn = currentPolicy[item.key] === 1;
                    const itemTitleId = `${itemIdPrefix}-${item.key}`;

                    return (
                        <li key={item.key} className="flex items-center gap-[12px] rounded-[16px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
                                <p id={itemTitleId} className={`font-semibold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`}>{item.title}</p>
                                <p className={`font-normal whitespace-pre-line ${bodySmallClassName} ${secondaryTextClassName}`}>{item.description}</p>
                            </div>
                            <button type="button" role="switch" aria-checked={isOn} aria-labelledby={itemTitleId} onClick={() => toggle(item.key)} className="relative flex-none cursor-pointer rounded-full touch-target">
                                <SwitchTrack isOn={isOn} size="medium"/>
                            </button>
                        </li>
                    );
                })}
            </ul>

            <div className="px-[22px] pt-[16px] pb-[22px]">
                <button type="button" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="flex h-[51.996px] w-full cursor-pointer items-center justify-center rounded-[138.068px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_8.284px_11.045px_rgba(245,67,54,0.2)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none">저장하기</button>
            </div>
        </TitledBottomSheet>
    );
}
