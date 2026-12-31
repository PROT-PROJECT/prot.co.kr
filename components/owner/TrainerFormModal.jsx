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
import {formatDate, toSelectOptions} from "@/lib/util/utils";

// 트레이너 정보 수정 모달. Figma 트레이너 관리02_ 트레이너 정보 수정(1:13629, 다크 31:36293) 451.05x409.59
// 트레이너 행 더보기 메뉴의 수정하기로 띄운다. Figma 에 여는 연결이 없어서 대표 웹의 다른 가운데 모달(설정02.1 회원권추가 1:14977)과 같은
// 딤 rgba(0,0,0,0.45), DISSOLVE 0.3초 EASE_OUT 을 쓰고 딤을 눌러도 닫히지 않는다 (CenterModal)
// 닫는 연결이 Figma 에 없지만 X, 취소는 문구대로 모달을 닫는다
// 칸은 설계대로 Figma 와 다르게 둔다 (설계 11 프론트 연동 9, 정해야할것 11-J, 11-R, 대표연동-11)
//   이름: 트레이너 계정 이름이라 다른 센터와 트레이너앱에서도 바뀐다. 50자까지
//   연락처: 트레이너 로그인 번호라 보기만 한다
//   이메일: 트레이너 계정에 이메일 칸이 없어 비활성 칸에 '-' 로 둔다
//   근무 정보: 입사일(오늘까지, 바꿨을 때만 보낸다)과 근무 상태(활동중, 휴직, 퇴사)를 저장한다
// 입력칸은 고른 트레이너 값으로 시작한다. 밝은 시안은 값 글자를 안내 문구 색(#666)으로, 다크 시안은 입력 값 색으로 그렸다. 입력 값이라 입력 값 색으로 그린다
// 변경사항 저장: PATCH /api/owner/center-trainers/{centerTrainer} (name, status, joined_on). 이름을 비우면 누를 수 없다
//   예정된 수업이나 대기 중인 예약 신청이 있는 트레이너를 퇴사로 바꾸면 서버 문구가 알림으로 뜨고 모달에 머문다
//   저장하면 트레이너 표와 숫자를, 이름이 바뀌어 보이는 회원 표 담당 트레이너, 대시보드 카드를 다시 받고 닫는다. 저장하는 동안은 닫지 않는다
// Figma 저장 버튼은 고정 폭(110.36px)이다. 글자 폭을 따르게 안쪽 여백(13px)으로 그린다 (Figma 글자에서는 같은 폭)

const emptyValues = {name: '', contact: '', status: CenterTrainerStatus.ACTIVE, joinedOn: ''};

// 칸 이름(formFieldLabelClassName) 아래 입력칸은 3.78px 떨어져 있다

// PROT / Input (Kind=Input 5). 다크 시안은 테두리가 border/control 이다
const inputBoxClassName = 'mt-[3.78px] h-[35.08px] w-full rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]';
const inputTextClassName = `min-w-0 bg-transparent font-normal outline-none ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-text-muted-contrast)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;

// 상태 칸. Figma 회원권 칸(PROT / Controls Kind=Select product) 모양이다. 글자는 테두리 안쪽 10.34px 에 있고 화살표는 안쪽 오른쪽 11.57px 에 있다
const selectClassName = `mt-[3.78px] flex h-[35.08px] w-full items-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] pr-[41.15px] pl-[10.34px] text-left font-normal ${captionClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

// 상태 고르는 목록 (활동중, 휴직, 퇴사)
const statusOptions = toSelectOptions(Object.values(CenterTrainerStatus), FormatCenterTrainerStatus);

// 수정은 고른 트레이너 행(CenterTrainer) 값으로 시작한다
const getFormValues = centerTrainer => (centerTrainer === null ? emptyValues : {name: centerTrainer.trainer.name, contact: centerTrainer.trainer.contact, status: centerTrainer.status, joinedOn: centerTrainer.joined_on});

// isOpen: 열림, onClose: 닫기
// centerTrainer: 수정할 트레이너 (트레이너 표 행 CenterTrainer. 처음 열기 전이면 null), onSaved: 저장한 행을 받는다
export default function TrainerFormModal({isOpen, onClose, centerTrainer, onSaved}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, handleSubmit} = useForm({defaultValues: emptyValues});
    const name = useWatch({control, name: 'name'});
    const joinedOn = useWatch({control, name: 'joinedOn'});
    // 서버는 빈 입사일을 받으면 그대로 두므로, 있던 입사일을 지우고는 저장하지 못하게 한다
    const isJoinedOnCleared = joinedOn === '' && Boolean(centerTrainer?.joined_on);
    const titleId = `${fieldId}-title`;

    const saveMutation = useMutation({
        mutationFn: values => ownerCenterTrainersApi.update(centerTrainer.id, {
            name: values.name.trim(),
            status: values.status,
            ...(values.joinedOn !== '' && values.joinedOn !== centerTrainer.joined_on && {joined_on: values.joinedOn}),
        }),
        onSuccess: async response => {
            onSaved?.(response.data.data);
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ['owner', 'center-trainers']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'center-users']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'dashboard']}),
            ]);
            onClose();
        },
    });
    const isSubmitDisabled = name.trim() === '' || isJoinedOnCleared || saveMutation.isPending;

    // 저장하는 동안은 X, 취소, Esc 로 닫지 않는다 (닫고 다른 트레이너를 열면 앞 저장이 끝나며 새 모달을 닫는다)
    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    // 열 때마다 입력칸을 고른 트레이너 값으로 되돌린다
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

            {/* Figma 는 이 칸을 높이 280px 의 안쪽 스크롤로 그렸고 내용 아래 23.13px 가 빈다 */}
            <div className="flex flex-col pt-[15.35px] pr-[20.32px] pb-[23.13px] pl-[19.78px]">
                <OwnerFormSectionTitle className="gap-[5.85px]">기본 정보</OwnerFormSectionTitle>
                <div className="mt-[5.1px] grid grid-cols-2 gap-x-[11.69px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-name`} className={formFieldLabelClassName}>이름</label>
                        <input id={`${fieldId}-name`} type="text" autoComplete="off" maxLength={TRAINER_NAME_MAX_LENGTH} {...register('name')} className={`px-[12px] ${inputBoxClassName} ${inputTextClassName}`}/>
                    </div>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-contact`} className={formFieldLabelClassName}>연락처</label>
                        {/* 트레이너 로그인 번호라 보기만 한다. 숫자만 값으로 두고 하이픈을 붙여 보여 준다 */}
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
                {/* 트레이너 계정에 이메일 칸이 없어 자리만 둔다 */}
                <div className="mt-[7.69px]">
                    <label htmlFor={`${fieldId}-email`} className={formFieldLabelClassName}>이메일</label>
                    <input id={`${fieldId}-email`} type="text" value="-" disabled readOnly className={`px-[12px] opacity-40 ${inputBoxClassName} ${inputTextClassName}`}/>
                </div>
                <OwnerFormSectionTitle className="mt-[15.35px] gap-[5.85px]">근무 정보</OwnerFormSectionTitle>
                <div className="mt-[5.1px] grid grid-cols-2 gap-x-[11.69px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-joined`} className={formFieldLabelClassName}>입사일</label>
                        <input id={`${fieldId}-joined`} type="date" max={formatDate(new Date())} {...register('joinedOn')} className={`px-[10.34px] dark:[color-scheme:dark] ${inputBoxClassName} ${inputTextClassName}`}/>
                        {isJoinedOnCleared && <p role="alert" className={`mt-[4px] ${captionClassName} text-[color:var(--prot-color-brand-primary)]`}>입사일을 선택해 주세요</p>}
                    </div>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-status`} className={formFieldLabelClassName}>근무 상태</label>
                        <div className={`relative ${selectGroupClassName}`}>
                            <Controller
                                control={control}
                                name="status"
                                render={({field}) => (
                                    <OwnerSelect id={`${fieldId}-status`} label="근무 상태" value={field.value} options={statusOptions} onChange={field.onChange} className={selectClassName}>
                                        <span className="min-w-0 truncate">{FormatCenterTrainerStatus[field.value]}</span>
                                    </OwnerSelect>
                                )}
                            />
                            <ThemeImg className={`pointer-events-none absolute top-[calc(50%+1.89px)] right-[11.57px] size-[18px] -translate-y-1/2 ${selectChevronClassName}`} src="/images/owner-common/icon_select.svg" darkSrc="/images/owner-common/icon_select_dark.svg" width={18} height={18} alt=""/>
                        </div>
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
