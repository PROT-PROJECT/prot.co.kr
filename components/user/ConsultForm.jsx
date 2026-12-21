'use client';

import {useForm} from "react-hook-form";
import {useRouter} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ScheduleDateSelect, {ScheduleDateSelectSkeleton} from "@/components/user/ScheduleDateSelect";
import ScheduleRequestInput from "@/components/user/ScheduleRequestInput";
import ScheduleSubmitBar from "@/components/user/ScheduleSubmitBar";
import ScheduleTimeSelect from "@/components/user/ScheduleTimeSelect";
import ChoiceButton from "@/components/app/ChoiceButton";
import consultationsApi from "@/lib/api/consultationsApi";
import {ConsultationPurpose, FormatConsultationPurpose} from "@/enums/types";
import {formatMonthDayWeekday, getScheduleSelection} from "@/lib/util/utils";

const availableTimesQueryKey = ['consultation-available-times'];

const CONSULT_PRICE = '무료';

const defaultValues = {
    purpose: null,
    date: null,
    time: null,
    description: '',
};

const sectionTitleClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const purposeClassName = 'flex h-[46px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[14px] border px-[9px] py-px whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] outline-none';

const otherPurposeClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold text-[color:var(--prot-color-text-muted-contrast)] focus-visible:border-[rgba(245,67,54,0.4)] focus-visible:text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:focus-visible:border-[rgba(245,67,54,0.4)]';

export default function ConsultForm() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const {register, setValue, watch} = useForm({defaultValues});
    const selectedPurpose = watch('purpose');
    const selectedDate = watch('date');
    const selectedTime = watch('time');
    const description = watch('description');

    const {data: availableDays, isLoading, isError, isFetching, refetch} = useQuery({
        queryKey: availableTimesQueryKey,
        queryFn: () => consultationsApi.availableTimes().then(res => res.data.data),
        staleTime: 0,
    });

    const consultMutation = useMutation({
        mutationFn: (params) => consultationsApi.store(params),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: availableTimesQueryKey});
            router.replace('/pt');
        },
        onError: () => queryClient.invalidateQueries({queryKey: availableTimesQueryKey}),
    });

    if (isError) return null;

    const days = isLoading ? [] : availableDays.map(day => ({date: day.date, slots: day.hours}));
    const {selectedDay, times, availableTime} = getScheduleSelection(days, selectedDate, selectedTime);

    const isSubmitting = consultMutation.isPending || consultMutation.isSuccess;
    const canSubmit = selectedPurpose !== null && selectedDay !== undefined && availableTime !== null && !isSubmitting;
    const summary = [selectedDay ? formatMonthDayWeekday(selectedDay.date) : '', availableTime ?? ''].filter(Boolean).join(' ');

    const selectDate = (date) => {
        setValue('date', date);
        setValue('time', null);
    };

    const submit = () => consultMutation.mutate({
        purpose: selectedPurpose,
        visit_date: selectedDay.date,
        visit_time: availableTime,
        description,
    });

    return (
        <>
            <div className="mt-[19.34px] flex flex-col gap-[32px] px-[17px] pb-[130.67px]">
                <section className="flex flex-col gap-[12px]">
                    <h2 className={sectionTitleClassName}>방문 목적</h2>
                    <div role="radiogroup" aria-label="방문 목적" className="flex gap-[8px]">
                        {Object.values(ConsultationPurpose).map(purpose => (
                            <ChoiceButton key={purpose} isSelected={purpose === selectedPurpose} onSelect={() => setValue('purpose', purpose)} className={purposeClassName} otherClassName={otherPurposeClassName}>
                                {FormatConsultationPurpose[purpose]}
                            </ChoiceButton>
                        ))}
                    </div>
                </section>

                {isLoading ? (
                    <ScheduleDateSelectSkeleton/>
                ) : (
                    <ScheduleDateSelect dates={days.map(day => ({date: day.date, isClosed: day.slots.length === 0}))} selectedDate={selectedDay ? selectedDay.date : null} onSelect={selectDate}/>
                )}
                <ScheduleTimeSelect times={times} selectedTime={availableTime} onSelect={time => setValue('time', time)} onRefresh={() => refetch()} isRefreshing={isFetching}/>
                <ScheduleRequestInput registration={register('description')} length={description.length}/>
            </div>

            <ScheduleSubmitBar summary={summary} price={CONSULT_PRICE} canSubmit={canSubmit} onSubmit={submit}>
                문의하기
            </ScheduleSubmitBar>
        </>
    );
}
