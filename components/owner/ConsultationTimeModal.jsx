'use client';

import {useEffect, useMemo} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import ThemeImg from "@/components/ThemeImg";
import OwnerHoursRow, {OwnerHoursRowSkeleton} from "@/components/owner/OwnerHoursRow";
import {initialOwnerHours, isOwnerHoursFilled, toCenterHoursParams, toOwnerHours} from "@/components/owner/ownerHours";
import useOwnerHours from "@/hooks/useOwnerHours";
import useOwnerCenterHoursQuery from "@/hooks/useOwnerCenterHoursQuery";
import ownerCenterHoursApi from "@/lib/api/owner/ownerCenterHoursApi";
import {CenterHourType} from "@/enums/types";
import {bodySmallClassName, borderColorClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";

const timeInputClassName = `h-[38.01px] w-full min-w-0 flex-1 rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[12px] font-semibold text-[color:var(--prot-color-text-muted-contrast)] outline-none disabled:bg-[var(--prot-color-supporting-fdfdfd)] disabled:text-[color:var(--prot-color-supporting-e0e1e3)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:disabled:bg-[var(--prot-dark-surface-elevated)] dark:disabled:text-[color:var(--prot-dark-text-secondary)] dark:disabled:opacity-40 ${bodySmallClassName}`;

const hoursRowClassNames = {
    labelClassName: 'w-[108.04px]',
    timesClassName: 'w-[273px] gap-[var(--prot-shared-itemspacing-8,8px)]',
    timeInputClassName,
};

const timeSkeletonClassName = 'h-[38.01px] min-w-0 flex-1 rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)]';

export default function ConsultationTimeModal({isOpen, onClose}) {
    const queryClient = useQueryClient();
    const hoursQuery = useOwnerCenterHoursQuery(CenterHourType.CONSULTATION, {enabled: isOpen});
    const isReady = hoursQuery.isSuccess && !hoursQuery.isFetching;
    const isFailed = hoursQuery.isError && !hoursQuery.isFetching;
    const savedHours = useMemo(() => (hoursQuery.isSuccess ? toOwnerHours(hoursQuery.data) : initialOwnerHours), [hoursQuery.isSuccess, hoursQuery.data]);
    const {weekHours, holidayHours, changeTime, toggleClosed, resetHours} = useOwnerHours(savedHours);

    useEffect(() => {
        if (isOpen && isReady) resetHours();
    }, [isOpen, isReady, resetHours]);

    const saveMutation = useMutation({
        mutationFn: () => ownerCenterHoursApi.update({type: CenterHourType.CONSULTATION, hours: toCenterHoursParams([...weekHours, holidayHours])}),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['owner', 'center-hours'], refetchType: 'none'});
            onClose();
        },
    });
    const isSubmitDisabled = !isReady || !isOwnerHoursFilled([...weekHours, holidayHours]) || saveMutation.isPending;

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy="consultation-time-modal-title"
            panelClassName="max-w-[564px] rounded-[var(--prot-shared-cornerradius-30-90218734741211,30.902px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1.717px_3.434px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <h2 id="consultation-time-modal-title" className={`h-[72.27px] border-b-[0.981px] pt-[23.28px] pl-[21.28px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${borderColorClassName} ${primaryTextClassName}`}>
                상담 시간 설정
            </h2>

            {!isFailed && (
                <>
                    <div aria-busy={!isReady} className="mt-[8.01px] flex flex-col gap-[0.414px] px-[21.24px]">
                        {weekHours.map(day => (isReady
                            ? <OwnerHoursRow key={day.key} day={day} onChangeTime={changeTime} onToggleClosed={toggleClosed} className={`h-[66.594px] border-b-[0.981px] pt-[0.981px] ${borderColorClassName}`} {...hoursRowClassNames}/>
                            : <OwnerHoursRowSkeleton key={day.key} label={day.label} className={`h-[66.594px] border-b-[0.981px] pt-[0.981px] ${borderColorClassName}`} timeSkeletonClassName={timeSkeletonClassName} {...hoursRowClassNames}/>
                        ))}
                    </div>
                    {isReady
                        ? <OwnerHoursRow day={holidayHours} onChangeTime={changeTime} onToggleClosed={toggleClosed} className="mt-[7.81px] h-[52px] px-[21.28px]" {...hoursRowClassNames}/>
                        : <OwnerHoursRowSkeleton label={holidayHours.label} className="mt-[7.81px] h-[52px] px-[21.28px]" timeSkeletonClassName={timeSkeletonClassName} {...hoursRowClassNames}/>}
                </>
            )}

            <div className={`mt-[-2.45px] flex h-[71.29px] items-start justify-end border-t-[0.981px] bg-[var(--prot-color-supporting-fafbfd)] pt-[14.62px] pr-[21.65px] dark:bg-[var(--prot-dark-background-secondary)] ${borderColorClassName}`}>
                <div className="flex items-center gap-[var(--prot-shared-itemspacing-10,10px)]">
                    <button type="button" onClick={onClose} disabled={saveMutation.isPending} className="flex h-[40.018px] w-[51.641px] cursor-pointer disabled:cursor-default items-center justify-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]">
                        취소
                    </button>
                    <button type="button" onClick={() => saveMutation.mutate()} disabled={isSubmitDisabled} className="flex h-[44px] cursor-pointer disabled:cursor-default disabled:opacity-40 items-center justify-center gap-[8px] rounded-[17.168px] bg-[var(--prot-color-brand-primary)] px-[14px] text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] dark:h-[40.018px] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none">
                        <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                        작성 완료
                    </button>
                </div>
            </div>
        </CenterModal>
    );
}

