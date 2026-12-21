'use client';

import {useCallback, useEffect, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import AppWithdrawnBadge from "@/components/owner/AppWithdrawnBadge";
import OwnerStatusTabs from "@/components/owner/OwnerStatusTabs";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import {OwnerRowCheckbox, OwnerTableHeadRow} from "@/components/owner/OwnerTableParts";
import UserMessagePanel from "@/components/owner/UserMessagePanel";
import OwnerConversationPanel from "@/components/owner/OwnerConversationPanel";
import TrainerRowMenu from "@/components/owner/TrainerRowMenu";
import TrainerFormModal from "@/components/owner/TrainerFormModal";
import TrainerInviteModal from "@/components/owner/TrainerInviteModal";
import TrainerUserListPanel from "@/components/owner/TrainerUserListPanel";
import TrainerUserDetailPanel from "@/components/owner/TrainerUserDetailPanel";
import TrainerUserRoutinePanel from "@/components/owner/TrainerUserRoutinePanel";
import LessonJournalPanel from "@/components/owner/LessonJournalPanel";
import useQueryForm from "@/hooks/useQueryForm";
import useListPageClamp from "@/hooks/useListPageClamp";
import useTableRowSelection from "@/hooks/useTableRowSelection";
import useOwnerCenterTrainerSummaryQuery from "@/hooks/useOwnerCenterTrainerSummaryQuery";
import {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {CenterTrainerStatus, FormatCenterTrainerStatus} from "@/enums/statuses";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatDate, formatListCountLabel, formatNullableContact, formatNumber, getNameInitial} from "@/lib/util/utils";
import {showConfirm} from "@/lib/util/dialog";
import {
    badgeTones,
    bodySmallClassName,
    borderColorClassName,
    cardClassName,
    rowIconButtonClassName,
    tableHeaderLabelClassName,
    tableMainTextClassName,
    tableSelectedRowClassName,
    tableSubTextClassName,
} from "@/components/owner/ownerClassNames";

const statusTabs = [
    {key: '', label: '전체', getCount: summary => summary.total_count},
    ...Object.values(CenterTrainerStatus).map(status => ({
        key: status,
        label: FormatCenterTrainerStatus[status],
        getCount: summary => summary.status_counts[status],
    })),
];

const statusBadgeTones = {
    [CenterTrainerStatus.ACTIVE]: badgeTones.success,
    [CenterTrainerStatus.ON_LEAVE]: badgeTones.warning,
    [CenterTrainerStatus.RESIGNED]: badgeTones.inactive,
};

const getTrainerSendBlockedText = (conversation) => (conversation.trainer.deleted_at === null ? null : '앱을 탈퇴한 트레이너에게는 보낼 수 없어요');

const skeletonRowCount = 10;

const columnsClassName = 'grid grid-cols-[49.48px_minmax(120px,105fr)_minmax(0,143.49fr)_minmax(0,127.31fr)_minmax(0,170.79fr)_minmax(0,187.32fr)_minmax(0,243.86fr)_114.75px]';

const inviteButtonClassName = 'mt-[16px] flex h-[36px] flex-none cursor-pointer items-center justify-center rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const rowClassName = `h-[62.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

const cellClassName = 'flex min-w-0 flex-col gap-[3px] pr-[12px]';

const formatUserChange = (count) => (count >= 0 ? `+${count}` : `${count}`);

export default function TrainerBoard({className = ''}) {
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({status: '', page: 1});
    const queryClient = useQueryClient();
    const [menuTrainerId, setMenuTrainerId] = useState(null);
    const [editingTrainer, setEditingTrainer] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [journalTrainer, setJournalTrainer] = useState(null);
    const [isUserListOpen, setIsUserListOpen] = useState(false);
    const [selectedTrainerUser, setSelectedTrainerUser] = useState(null);
    const [isUserDetailOpen, setIsUserDetailOpen] = useState(false);
    const [journalLessonId, setJournalLessonId] = useState(null);
    const [isJournalOpen, setIsJournalOpen] = useState(false);
    const [isRoutinesOpen, setIsRoutinesOpen] = useState(false);
    const [messageUser, setMessageUser] = useState(null);
    const [isMessagePanelOpen, setIsMessagePanelOpen] = useState(false);
    const [messageTrainer, setMessageTrainer] = useState(null);
    const [isTrainerMessageOpen, setIsTrainerMessageOpen] = useState(false);

    const selectedStatus = statusTabs.some(tab => tab.key === form.status) ? form.status : '';
    const page = Math.max(form.page, 1);
    const listParams = {...form, status: selectedStatus, page};

    const summaryQuery = useOwnerCenterTrainerSummaryQuery();
    const listQuery = useQuery({
        queryKey: ['owner', 'center-trainers', 'list', listParams],
        queryFn: () => ownerCenterTrainersApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const centerTrainers = listQuery.data === undefined ? null : listQuery.data.data;
    const selection = useTableRowSelection(isListLoading ? null : centerTrainers, JSON.stringify(listParams));

    const deleteMutation = useMutation({
        mutationFn: (centerTrainerId) => ownerCenterTrainersApi.destroy(centerTrainerId),
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: ['owner', 'center-trainers']}),
            queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
        ]),
    });

    const confirmDelete = async (centerTrainer) => {
        const isConfirmed = await showConfirm({
            title: '트레이너를 삭제할까요?',
            description: `${centerTrainer.trainer.name} 트레이너가 이 센터에서 빠져요. 담당 회원의 PT 나 대기 중인 예약 신청이 남아 있으면 삭제할 수 없어요.`,
            confirmLabel: '삭제하기',
            isDestructive: true,
        });

        if (isConfirmed) deleteMutation.mutate(centerTrainer.id);
    };

    const selectStatus = statusKey => {
        setForm({status: statusKey, page: 1});
    };

    const closeMenu = () => setMenuTrainerId(null);

    const openEditModal = centerTrainer => {
        setEditingTrainer(centerTrainer);
        setIsEditModalOpen(true);
    };

    const openUserList = centerTrainer => {
        setJournalTrainer(centerTrainer);
        setIsUserListOpen(true);
    };

    const openUserDetail = trainerUser => {
        setSelectedTrainerUser(trainerUser);
        setIsUserDetailOpen(true);
    };

    const openJournal = lesson => {
        setJournalLessonId(lesson.id);
        setIsRoutinesOpen(false);
        setIsJournalOpen(true);
    };

    const openRoutines = () => {
        setIsJournalOpen(false);
        setIsRoutinesOpen(true);
    };

    const openUserMessage = centerUser => {
        setMessageUser(centerUser);
        setIsMessagePanelOpen(true);
    };

    const openTrainerMessage = centerTrainer => {
        setMessageTrainer(centerTrainer);
        setIsTrainerMessageOpen(true);
    };

    const closeMessagePanel = useCallback(() => setIsMessagePanelOpen(false), []);
    const closeTrainerMessage = useCallback(() => setIsTrainerMessageOpen(false), []);

    const isOnlyUserListOpen = isUserListOpen && !isUserDetailOpen && !isMessagePanelOpen && !isRoutinesOpen;
    useEffect(() => {
        if (!isOnlyUserListOpen) return;
        const closeOnEscape = event => {
            if (event.key === 'Escape') setIsUserListOpen(false);
        };
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [isOnlyUserListOpen]);

    const tabs = statusTabs.map(tab => ({
        key: tab.key,
        label: summaryQuery.isLoading ? <>{tab.label}<CountSkeleton/></> : (summaryQuery.data === undefined ? tab.label : `${tab.label} ${tab.getCount(summaryQuery.data)}`),
    }));

    const messageTrainerName = messageTrainer === null ? '' : messageTrainer.trainer.name;

    return (
        <>
            <section aria-label="트레이너 목록" className={`${cardClassName} ${className}`}>
                <div className="-mt-[0.245px] flex h-[68px] items-start justify-between gap-[12px] border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[19.67px] pl-[19.81px] dark:border-[var(--prot-dark-border-control)]">
                    <OwnerStatusTabs
                        label="트레이너 상태"
                        tabs={tabs}
                        selectedKey={selectedStatus}
                        onSelect={selectStatus}
                        className="mt-[15.918px] h-[35px] items-start gap-[29.33px] pt-[4.08px] pr-[9px] pl-[3.67px]"
                        tabClassName="gap-[4px] px-[8px]"
                    />

                    <div className="flex min-w-0 items-start gap-[8px]">
                        <OwnerSearchForm label="트레이너 이름 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={NAME_SEARCH_WORD_MAX_LENGTH} className="mt-[16.66px]"/>
                        <button type="button" data-owner-guide="trainer-invite" aria-haspopup="dialog" aria-expanded={isInviteModalOpen} onClick={() => setIsInviteModalOpen(true)} className={inviteButtonClassName}>트레이너 초대</button>
                    </div>
                </div>

                <div role="table" aria-label="트레이너" aria-busy={isListLoading}>
                    <OwnerTableHeadRow
                        columnsClassName={columnsClassName}
                        selectAllLabel="트레이너 전체 고르기"
                        allCheckedState={selection.allCheckedState}
                        onToggleAll={selection.toggleAll}
                        isSelectAllDisabled={!selection.hasRows}
                    >
                        <span role="columnheader" className={`mt-[14.16px] pr-[12px] ${tableHeaderLabelClassName}`}>트레이너</span>
                        <span role="columnheader" className={`mt-[14.16px] pr-[12px] ${tableHeaderLabelClassName}`}>이메일</span>
                        <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>입사일</span>
                        <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>담당 회원</span>
                        <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>1회 PT 매출</span>
                        <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>상태</span>
                        <span role="columnheader"><span className="sr-only">관리</span></span>
                    </OwnerTableHeadRow>

                    {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <div key={index} role="row" className={rowClassName}>
                            <span role="cell"/>
                            <span role="cell" className="flex min-w-0 items-start gap-[10px] pr-[12px]">
                                <Skeleton className="mt-[14.33px] size-[34px] flex-none rounded-[var(--prot-shared-cornerradius-17,17px)]"/>
                                <Skeleton className="mt-[24.33px] h-[14px] min-w-0 flex-1 rounded-[4px]"/>
                            </span>
                            <span role="cell" className="pt-[24.33px] pr-[12px]"><Skeleton className="h-[12px] w-[80%] rounded-[4px]"/></span>
                            {Array.from({length: 3}, (_, cellIndex) => (
                                <span key={cellIndex} role="cell" className="flex min-w-0 flex-col gap-[7px] pt-[15.085px] pr-[12px]">
                                    <Skeleton className="h-[13px] w-[56px] rounded-[4px]"/>
                                    <Skeleton className="h-[12px] w-[64px] rounded-[4px]"/>
                                </span>
                            ))}
                            <span role="cell" className="pt-[22px]"><Skeleton className="h-[24px] w-[55.84px] rounded-[100px]"/></span>
                            <span role="cell"/>
                        </div>
                    ))}

                    {!isListLoading && centerTrainers !== null && centerTrainers.length === 0 && (
                        <EmptyNotice className="px-[19.81px] py-[20px]">{form.word === '' && selectedStatus === '' ? '아직 소속된 트레이너가 없어요' : '조건에 맞는 트레이너가 없어요'}</EmptyNotice>
                    )}

                    {!isListLoading && centerTrainers !== null && centerTrainers.map(centerTrainer => (
                        <div key={centerTrainer.id} role="row" className={`${rowClassName} ${selection.isSelected(centerTrainer.id) ? tableSelectedRowClassName : ''}`}>
                            <OwnerRowCheckbox label={`${centerTrainer.trainer.name} 고르기`} isChecked={selection.isSelected(centerTrainer.id)} onToggle={() => selection.toggle(centerTrainer.id)}/>
                            <span role="cell" className="flex min-w-0 items-start gap-[10px] pr-[12px]">
                                <span aria-hidden="true" className="mt-[14.33px] flex size-[34px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-17,17px)] bg-[var(--prot-color-text-secondary)] font-extrabold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                                    <span className={bodySmallClassName}>{getNameInitial(centerTrainer.trainer.name)}</span>
                                </span>
                                <span className="flex min-w-0 pt-[21.33px]">
                                    <span className={`font-semibold ${tableMainTextClassName}`}>{centerTrainer.trainer.name}</span>
                                </span>
                            </span>
                            <span role="cell" className="flex min-w-0 pt-[22.33px] pr-[12px]">
                                <span className={tableSubTextClassName}>{formatNullableContact(centerTrainer.trainer.contact)}</span>
                            </span>
                            <span role="cell" className={`pt-[13.085px] ${cellClassName}`}>
                                <span className={`font-semibold ${tableMainTextClassName}`}>{centerTrainer.tenure_years}년차</span>
                                <span className={tableSubTextClassName}>{formatDate(centerTrainer.joined_on, '.').slice(2)} 입사</span>
                            </span>
                            <span role="cell" className={`pt-[13.745px] ${cellClassName}`}>
                                <span className={`pl-[1.31px] font-bold ${tableMainTextClassName}`}>{formatNumber(centerTrainer.user_count)}명</span>
                                <span className={tableSubTextClassName}>{formatUserChange(centerTrainer.user_change_count)}</span>
                            </span>
                            <span role="cell" className={`pt-[13.085px] ${cellClassName}`}>
                                <span className={`font-semibold ${tableMainTextClassName}`}>{formatNumber(centerTrainer.single_pt_amount)}</span>
                                <span className={tableSubTextClassName}>{formatNumber(centerTrainer.single_pt_count)}건</span>
                            </span>
                            <span role="cell" className="flex min-w-0 items-start gap-[10px] pt-[22px]">
                                <span className="flex w-[55.84px] flex-none justify-center">
                                    <OwnerDotBadge label={FormatCenterTrainerStatus[centerTrainer.status]} tone={statusBadgeTones[centerTrainer.status]} className="h-[24px] flex-none items-center px-[8px]"/>
                                </span>
                                {centerTrainer.trainer.deleted_at !== null && <AppWithdrawnBadge/>}
                            </span>
                            <span role="cell" className="flex gap-[6px] pt-[17.33px]">
                                <button type="button" aria-label={`${centerTrainer.trainer.name} 메시지`} aria-haspopup="dialog" onClick={() => openTrainerMessage(centerTrainer)} className={rowIconButtonClassName}>
                                    <ThemeImg className="size-[16px]" src="/images/owner-common/icon_message.svg" darkSrc="/images/owner-common/icon_message_dark.svg" width={16} height={16} alt=""/>
                                </button>
                                <TrainerRowMenu
                                    trainerName={centerTrainer.trainer.name}
                                    isOpen={menuTrainerId === centerTrainer.id}
                                    onOpen={() => setMenuTrainerId(centerTrainer.id)}
                                    onClose={closeMenu}
                                    onEdit={() => openEditModal(centerTrainer)}
                                    onDelete={() => confirmDelete(centerTrainer)}
                                    isDeleting={deleteMutation.isPending}
                                    onOpenJournal={() => openUserList(centerTrainer)}
                                    buttonClassName={rowIconButtonClassName}
                                />
                            </span>
                        </div>
                    ))}
                </div>

                <OwnerListFooter
                    countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '명'))}
                    page={page}
                    lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                    onChangePage={nextPage => setForm({page: nextPage})}
                    className="mt-[13.245px] pb-[11px]"
                    countClassName="pl-[19.48px]"
                    paginationClassName="mt-[3px]"
                />
            </section>

            <TrainerFormModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} centerTrainer={editingTrainer}/>
            <TrainerInviteModal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)}/>
            <TrainerUserListPanel isOpen={isUserListOpen} onClose={() => setIsUserListOpen(false)} centerTrainer={journalTrainer} onSelectUser={openUserDetail}/>
            <TrainerUserDetailPanel isOpen={isUserDetailOpen} onClose={() => setIsUserDetailOpen(false)} centerTrainer={journalTrainer} trainerUser={selectedTrainerUser} onOpenMessage={openUserMessage} onOpenJournal={openJournal} onOpenRoutines={openRoutines}/>
            <LessonJournalPanel isOpen={isJournalOpen} onClose={() => setIsJournalOpen(false)} lessonId={journalLessonId} dimClassName="bg-transparent"/>
            <TrainerUserRoutinePanel isOpen={isRoutinesOpen} onClose={() => setIsRoutinesOpen(false)} centerTrainer={journalTrainer} trainerUser={selectedTrainerUser}/>
            <UserMessagePanel isOpen={isMessagePanelOpen} onClose={closeMessagePanel} centerUser={messageUser}/>
            <OwnerConversationPanel
                isOpen={isTrainerMessageOpen}
                onClose={closeTrainerMessage}
                openParams={messageTrainer === null ? null : {trainer_id: messageTrainer.trainer_id}}
                title={`${messageTrainerName} 트레이너`}
                emptyText={`${messageTrainerName} 트레이너와 주고받은 메시지가 없어요`}
                getSendBlockedText={getTrainerSendBlockedText}
            />
        </>
    );
}
