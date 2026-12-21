'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import ThemeImg from "@/components/ThemeImg";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {PtCancelPolicy} from "@/enums/types";
import {PT_CANCEL_HOURS_OPTIONS} from "@/lib/util/constants";
import {formatCancelPolicy} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    primaryTextClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    surfaceClassName,
} from "@/components/owner/ownerClassNames";

const getOptionValue = (cancelPolicy, cancelHours) => (cancelHours === null ? cancelPolicy : `${cancelPolicy}-${cancelHours}`);

const policyOptions = [
    {cancelPolicy: PtCancelPolicy.PREVIOUS_DAY, cancelHours: null},
    ...[...PT_CANCEL_HOURS_OPTIONS].reverse().map(hours => ({cancelPolicy: PtCancelPolicy.HOURS_BEFORE, cancelHours: hours})),
    {cancelPolicy: PtCancelPolicy.BEFORE_START, cancelHours: null},
].map(option => ({
    ...option,
    value: getOptionValue(option.cancelPolicy, option.cancelHours),
    label: option.cancelPolicy === PtCancelPolicy.PREVIOUS_DAY ? `${formatCancelPolicy(option.cancelPolicy)} (기본)` : formatCancelPolicy(option.cancelPolicy, option.cancelHours),
}));

export default function SettingsBookingCancelCard({className = ''}) {
    const titleId = useId();
    const {data: center, isLoading, isError} = useOwnerCenterQuery();

    if (isError) return null;

    return (
        <section aria-labelledby={titleId} className={`p-[24px] ${settingsCardClassName} ${className}`}>
            <h2 id={titleId} className={settingsCardTitleClassName}>PT 예약 취소 기준</h2>
            <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                회원은 승인된 PT 예약을 이 기준까지 회원앱에서 취소할 수 있어요. 마감 전에 취소하면 이용 횟수가 차감되지 않고, 마감이 지나면 취소할 수 없어요.<br/>
                바꾼 기준은 이후 예약부터 적용되고, 이미 받은 예약은 예약할 때의 기준을 따라요.
            </p>

            {isLoading ? (
                <div className={policyFormClassName}>
                    <Skeleton className="h-[40px] w-[300px] max-w-full rounded-[10px]"/>
                    <Skeleton className="h-[40px] w-[62px] rounded-[10px]"/>
                </div>
            ) : (
                <BookingCancelPolicyForm key={center.id} center={center}/>
            )}
        </section>
    );
}

const policyFormClassName = 'mt-[16px] flex flex-wrap items-center gap-[8px]';

function BookingCancelPolicyForm({center}) {
    const queryClient = useQueryClient();
    const selectId = useId();
    const [selectedValue, setSelectedValue] = useState(null);

    const saveMutation = useMutation({
        mutationFn: (option) => ownerCentersApi.updateBookingCancelPolicy({booking_cancel_policy: option.cancelPolicy, booking_cancel_hours: option.cancelHours}),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ownerCenterQueryKey});
            setSelectedValue(null);
        },
    });

    const savedValue = getOptionValue(center.booking_cancel_policy, center.booking_cancel_hours);
    const value = selectedValue ?? savedValue;
    const selectedOption = policyOptions.find(option => option.value === value);

    return (
        <div className={policyFormClassName}>
            <div className={`relative w-[300px] max-w-full ${selectGroupClassName}`}>
                <OwnerSelect
                    id={selectId}
                    label="PT 예약 취소 기준"
                    isLabelHidden
                    value={value}
                    options={policyOptions}
                    onChange={setSelectedValue}
                    className={`flex h-[40px] w-full items-center rounded-[10px] border pr-[38px] pl-[12px] text-left font-semibold ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`}
                >
                    <span className="min-w-0 truncate">{selectedOption.label}</span>
                </OwnerSelect>
                <ThemeImg className={`pointer-events-none absolute top-1/2 right-[10px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
            </div>
            <button type="button" onClick={() => saveMutation.mutate(selectedOption)} disabled={value === savedValue || saveMutation.isPending} className={settingsCardButtonClassName}>저장</button>
        </div>
    );
}
