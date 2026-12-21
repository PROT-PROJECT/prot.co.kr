'use client';

import {useEffect, useId} from "react";
import {Controller, useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import ContactInput from "@/components/ContactInput";
import CenterModal from "@/components/app/CenterModal";
import {OwnerFormCancelButton, OwnerFormModalHeader, OwnerFormSectionTitle, formFieldLabelClassName} from "@/components/owner/OwnerFormModalParts";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import {bodySmallClassName, borderColorClassName, captionClassName, labelSmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {CenterTrainerStatus, FormatCenterTrainerStatus} from "@/enums/statuses";
import {TRAINER_NAME_MAX_LENGTH} from "@/lib/util/constants";
import {toSelectOptions} from "@/lib/util/utils";

const emptyValues = {name: '', contact: '', status: CenterTrainerStatus.ACTIVE};

const inputBoxClassName = 'mt-[3.78px] h-[35.08px] w-full rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]';
const inputTextClassName = `min-w-0 bg-transparent font-normal outline-none ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-text-muted-contrast)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;

const selectClassName = `mt-[3.78px] flex h-[35.08px] w-full items-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] pr-[41.15px] pl-[10.34px] text-left font-normal ${captionClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

const statusOptions = toSelectOptions(Object.values(CenterTrainerStatus), FormatCenterTrainerStatus);

const getFormValues = centerTrainer => (centerTrainer === null ? emptyValues : {name: centerTrainer.trainer.name, contact: centerTrainer.trainer.contact, status: centerTrainer.status});

export default function TrainerFormModal({isOpen, onClose, centerTrainer}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, handleSubmit} = useForm({defaultValues: emptyValues});
    const name = useWatch({control, name: 'name'});
    const titleId = `${fieldId}-title`;

    const saveMutation = useMutation({
        mutationFn: values => ownerCenterTrainersApi.update(centerTrainer.id, {name: values.name.trim(), status: values.status}),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ['owner', 'center-trainers']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'center-users']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'dashboard']}),
            ]);
            onClose();
        },
    });
    const isSubmitDisabled = name.trim() === '' || saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    useEffect(() => {
        if (isOpen) reset(getFormValues(centerTrainer));
    }, [isOpen, centerTrainer, reset]);

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="max-w-[451.05px] rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-surface-default)] shadow-[0px_24px_60px_0px_rgba(23,23,23,0.28)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <OwnerFormModalHeader titleId={titleId} title="트레이너 정보 수정" onClose={closeModal}/>

            <div className="flex flex-col pt-[15.35px] pr-[20.32px] pb-[23.13px] pl-[19.78px]">
                <OwnerFormSectionTitle className="gap-[5.85px]">기본 정보</OwnerFormSectionTitle>
                <div className="mt-[5.1px] grid grid-cols-2 gap-x-[11.69px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-name`} className={formFieldLabelClassName}>이름</label>
                        <input id={`${fieldId}-name`} type="text" autoComplete="off" maxLength={TRAINER_NAME_MAX_LENGTH} {...register('name')} className={`px-[12px] ${inputBoxClassName} ${inputTextClassName}`}/>
                    </div>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-contact`} className={formFieldLabelClassName}>연락처</label>
                        <ContactInput
                            readOnly
                            control={control}
                            name="contact"
                            id={`${fieldId}-contact`}
                            labelClassName="block"
                            className={`px-[12px] ${inputBoxClassName} ${inputTextClassName}`}
                        />
                    </div>
                </div>
                <div className="mt-[7.69px]">
                    <label htmlFor={`${fieldId}-status`} className={formFieldLabelClassName}>상태</label>
                    <div className={`relative ${selectGroupClassName}`}>
                        <Controller
                            control={control}
                            name="status"
                            render={({field}) => (
                                <OwnerSelect id={`${fieldId}-status`} label="상태" value={field.value} options={statusOptions} onChange={field.onChange} className={selectClassName}>
                                    <span className="min-w-0 truncate">{FormatCenterTrainerStatus[field.value]}</span>
                                </OwnerSelect>
                            )}
                        />
                        <ThemeImg className={`pointer-events-none absolute top-[calc(50%+1.89px)] right-[11.57px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                    </div>
                </div>
            </div>

            <div className={`flex h-[60.62px] items-start justify-end border-t-[0.571px] bg-[var(--prot-color-supporting-fafbfd)] pt-[11.974px] pr-[14.44px] dark:bg-[var(--prot-dark-background-secondary)] ${borderColorClassName}`}>
                <div className="flex items-center gap-[8.35px]">
                    <OwnerFormCancelButton onClick={closeModal}/>
                    <button type="button" onClick={handleSubmit(values => saveMutation.mutate(values))} disabled={isSubmitDisabled} className={`flex h-[36px] flex-none cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-6,6px)] rounded-[10px] bg-[var(--prot-color-brand-primary)] px-[var(--prot-shared-paddingleft-13,13px)] font-bold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_4px_6px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}>
                        변경사항 저장
                        <ThemeImg className="size-[13.36px] flex-none" src="/images/owner-trainers/icon_check.svg" darkSrc="/images/owner-trainers/icon_check_dark.svg" width={13} height={13} alt=""/>
                    </button>
                </div>
            </div>
        </CenterModal>
    );
}
