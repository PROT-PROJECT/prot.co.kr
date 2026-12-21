'use client';

import {useCallback, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import AppWithdrawnBadge from "@/components/owner/AppWithdrawnBadge";
import OwnerStatusTabs from "@/components/owner/OwnerStatusTabs";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import OwnerSortLabel from "@/components/owner/OwnerSortLabel";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import {OwnerRowCheckbox, OwnerTableHeadRow} from "@/components/owner/OwnerTableParts";
import UserRowMenu from "@/components/owner/UserRowMenu";
import UserFormModal, {userFormModes} from "@/components/owner/UserFormModal";
import UserMessagePanel from "@/components/owner/UserMessagePanel";
import useOwnerCenterUserSummaryQuery, {invalidateOwnerCenterUsers} from "@/hooks/useOwnerCenterUserSummaryQuery";
import useQueryForm from "@/hooks/useQueryForm";
import useListPageClamp from "@/hooks/useListPageClamp";
import useTableRowSelection from "@/hooks/useTableRowSelection";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";
import {FormatUserStatus, UserStatus} from "@/enums/statuses";
import {EMPTY_CELL_LABEL, NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {addHyphen, formatDate, formatLastVisit, formatListCountLabel} from "@/lib/util/utils";
import TrainerInitialCircle from "@/components/owner/TrainerInitialCircle";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {
    badgeTones,
    borderColorClassName,
    cardClassName,
    labelSmallClassName,
    rowIconButtonClassName,
    surfaceClassName,
    tableDotBadgeClassName,
    tableDotBadgeDotClassName,
    tableHeaderLabelClassName,
    tableMainTextClassName,
    tableSelectedRowClassName,
    tableSubTextClassName,
} from "@/components/owner/ownerClassNames";

const statusTabs = [
    {key: '', label: '전체', getCount: summary => summary.total_count},
    ...[UserStatus.ACTIVE, UserStatus.EXPIRING, UserStatus.EXPIRED, UserStatus.DORMANT].map(status => ({
        key: status,
        label: FormatUserStatus[status],
        getCount: summary => summary.status_counts[status],
    })),
];

const statusBadgeTones = {
    [UserStatus.ACTIVE]: badgeTones.success,
    [UserStatus.EXPIRING]: badgeTones.warning,
    [UserStatus.EXPIRED]: {
        className: 'bg-[var(--prot-color-supporting-ef4444-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-feedback-errorSurface)] dark:text-[color:var(--prot-dark-text-primary)]',
        dotClassName: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
    },
    [UserStatus.DORMANT]: badgeTones.inactive,
};

const skeletonRowCount = 10;

const columnsClassName = 'grid grid-cols-[49.81px_minmax(0,105fr)_minmax(0,143.16fr)_minmax(0,160.03fr)_minmax(0,152fr)_minmax(0,173fr)_77.36px_minmax(0,152.89fr)_128.75px]';

const rowClassName = `h-[62.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

const getMembershipLabel = (centerUser) => {
    if (centerUser.pt_ticket !== null) return centerUser.pt_ticket.name;
    if (centerUser.membership !== null) return centerUser.membership.name;
    return EMPTY_CELL_LABEL;
};

const formatPtProgress = (ptTicket) => `${ptTicket.used_count}/${ptTicket.lesson_count} ${ptTicket.used_count === ptTicket.lesson_count ? '완료' : '진행'}`;

export default function UserBoard({className = ''}) {
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({status: '', page: 1});
    const queryClient = useQueryClient();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingCenterUser, setEditingCenterUser] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isMessagePanelOpen, setIsMessagePanelOpen] = useState(false);
    const [messageUser, setMessageUser] = useState(null);
    const [menuUserId, setMenuUserId] = useState(null);

    const selectedStatus = statusTabs.some(tab => tab.key === form.status) ? form.status : '';
    const page = Math.max(form.page, 1);
    const listParams = {...form, status: selectedStatus, page};

    const summaryQuery = useOwnerCenterUserSummaryQuery();
    const listQuery = useQuery({
        queryKey: ['owner', 'center-users', 'list', listParams],
        queryFn: () => ownerCenterUsersApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const centerUsers = listQuery.data === undefined ? null : listQuery.data.data;
    const selection = useTableRowSelection(isListLoading ? null : centerUsers, JSON.stringify(listParams));

    const linkMutation = useMutation({
        mutationFn: ({ids}) => ownerCenterUsersApi.requestLink({ids}).then(response => response.data.data),
        onSuccess: (result, {linkNeededCount}) => {
            selection.clear();
            const skippedCount = linkNeededCount - result.sent_count;
            showAlert({
                title: `${result.sent_count}명에게 연동 요청 문자를 발송했어요`,
                description: skippedCount > 0 ? `${skippedCount}명은 24시간 안에 이미 요청했거나 그사이 연동이 끝나 제외되었어요.` : null,
            });
        },
    });

    const requestLink = async () => {
        const linkNeededCount = selection.selectedRows.filter(centerUser => centerUser.user_id === null).length;

        if (linkNeededCount === 0) {
            showAlert({title: '연동이 필요한 회원을 선택해주세요', description: '연동필요로 표시된 회원에게만 연동 요청 문자가 발송돼요.'});
            return;
        }

        const isConfirmed = await showConfirm({
            title: '연동 요청 문자를 발송할까요?',
            description: `선택하신 회원 중 연동이 필요한 ${linkNeededCount}명에게 PROT 앱 연동 요청 문자가 발송돼요. 같은 회원에게는 24시간에 한 번만 발송돼요.`,
            confirmLabel: '발송하기',
        });

        if (isConfirmed) linkMutation.mutate({ids: selection.selectedIds, linkNeededCount});
    };

    const deleteMutation = useMutation({
        mutationFn: (centerUserId) => ownerCenterUsersApi.destroy(centerUserId),
        onSuccess: () => invalidateOwnerCenterUsers(queryClient),
    });

    const confirmDelete = async (centerUser) => {
        const isConfirmed = await showConfirm({
            title: '회원을 삭제할까요?',
            description: `${centerUser.name} 회원이 회원 목록에서 빠져요. 예정된 수업이 있으면 삭제할 수 없어요.`,
            confirmLabel: '삭제하기',
            isDestructive: true,
        });

        if (isConfirmed) deleteMutation.mutate(centerUser.id);
    };

    const selectStatus = statusKey => {
        setForm({status: statusKey, page: 1});
    };

    const closeMenu = () => setMenuUserId(null);

    const closeMessagePanel = useCallback(() => setIsMessagePanelOpen(false), []);

    const openMessagePanel = centerUser => {
        setMessageUser(centerUser);
        setIsMessagePanelOpen(true);
    };

    const openEditModal = centerUser => {
        setEditingCenterUser(centerUser);
        setIsEditModalOpen(true);
    };

    const tabs = statusTabs.map(tab => ({
        key: tab.key,
        label: summaryQuery.isLoading ? <>{tab.label}<CountSkeleton/></> : (summaryQuery.data === undefined ? tab.label : `${tab.label} ${tab.getCount(summaryQuery.data)}`),
    }));

    return (
        <>
            <section aria-label="회원 목록" className={`${cardClassName} ${className}`}>
                <div className="-mt-[0.245px] flex h-[68px] items-start justify-between gap-[12px] border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[10.12px] pl-[19.48px] dark:border-[var(--prot-dark-border-control)]">
                    <OwnerStatusTabs
                        label="회원 상태"
                        tabs={tabs}
                        selectedKey={selectedStatus}
                        onSelect={selectStatus}
                        className="mt-[16px] items-center gap-[7.97px] p-[4px]"
                        tabClassName="gap-[4px] px-[8px]"
                    />

                    <div className="mt-[16.66px] flex min-w-0 items-center gap-[var(--prot-shared-itemspacing-6,6px)]">
                        <OwnerSearchForm label="회원 이름 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={NAME_SEARCH_WORD_MAX_LENGTH}/>
                        <OwnerSortLabel>가입일 ↓</OwnerSortLabel>
                        <button
                            type="button"
                            data-owner-guide="user-add"
                            aria-haspopup="dialog"
                            disabled={linkMutation.isPending}
                            onClick={requestLink}
                            className={`flex h-[39px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-brand-primary)] px-[15px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${surfaceClassName}`}
                        >
                            일괄 연동
                        </button>
                        <button
                            type="button"
                            data-owner-guide="user-add"
                            aria-haspopup="dialog"
                            aria-expanded={isAddModalOpen}
                            onClick={() => setIsAddModalOpen(true)}
                            className={`flex h-[38px] flex-none cursor-pointer items-center justify-center gap-[var(--prot-shared-itemspacing-4,4px)] rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] px-[15px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}
                        >
                            회원 추가
                            <Img className="size-[16px] flex-none" src="/images/owner-users/icon_add.svg" width={16} height={16} alt=""/>
                        </button>
                    </div>
                </div>

                <div role="table" aria-label="회원" aria-busy={isListLoading}>
                    <OwnerTableHeadRow
                        columnsClassName={columnsClassName}
                        selectAllLabel="회원 전체 고르기"
                        allCheckedState={selection.allCheckedState}
                        onToggleAll={selection.toggleAll}
                        isSelectAllDisabled={!selection.hasRows}
                    >
                        <span role="columnheader" className={`relative -left-[0.33px] mt-[14.16px] pr-[12px] ${tableHeaderLabelClassName}`}>회원</span>
                        <span role="columnheader" className={`mt-[14.16px] pr-[12px] ${tableHeaderLabelClassName}`}>이메일</span>
                        <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>회원권 / 가입일</span>
                        <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>담당 트레이너</span>
                        <span role="columnheader" className={`mt-[14.245px] pr-[12px] ${tableHeaderLabelClassName}`}>방문 수</span>
                        <span role="columnheader" className={`mt-[14.245px] pl-[0.39px] ${tableHeaderLabelClassName}`}>상태</span>
                        <span role="columnheader" className={`mt-[14.245px] text-center ${tableHeaderLabelClassName}`}>회원 정보 요청</span>
                        <span role="columnheader"><span className="sr-only">관리</span></span>
                    </OwnerTableHeadRow>

                    {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <div key={index} role="row" className={rowClassName}>
                            <span role="cell"/>
                            <span role="cell" className="pt-[24.335px] pr-[12px]"><Skeleton className="h-[14px] w-[48px] rounded-[4px]"/></span>
                            <span role="cell" className="pt-[24.335px] pr-[12px]"><Skeleton className="h-[12px] w-[80%] rounded-[4px]"/></span>
                            {Array.from({length: 3}, (_, cellIndex) => (
                                <span key={cellIndex} role="cell" className="flex min-w-0 items-start gap-[7px] pr-[12px]">
                                    {cellIndex === 1 && <Skeleton className="mt-[18.33px] size-[26px] flex-none rounded-[13px]"/>}
                                    <span className="flex min-w-0 flex-1 flex-col gap-[7px] pt-[15.66px]">
                                        <Skeleton className="h-[13px] w-[56px] rounded-[4px]"/>
                                        <Skeleton className="h-[12px] w-[80%] rounded-[4px]"/>
                                    </span>
                                </span>
                            ))}
                            <span role="cell" className="pt-[22px]"><Skeleton className="h-[19.33px] w-[56px] rounded-[100px]"/></span>
                            <span role="cell"/>
                            <span role="cell"/>
                        </div>
                    ))}

                    {!isListLoading && centerUsers !== null && centerUsers.length === 0 && (
                        <EmptyNotice className="px-[19.48px] py-[20px]">{form.word === '' && selectedStatus === '' ? '아직 등록한 회원이 없어요' : '조건에 맞는 회원이 없어요'}</EmptyNotice>
                    )}

                    {!isListLoading && centerUsers !== null && centerUsers.map(centerUser => (
                        <div key={centerUser.id} role="row" className={`${rowClassName} ${selection.isSelected(centerUser.id) ? tableSelectedRowClassName : ''}`}>
                            <OwnerRowCheckbox label={`${centerUser.name} 고르기`} isChecked={selection.isSelected(centerUser.id)} onToggle={() => selection.toggle(centerUser.id)}/>
                            <span role="cell" className="flex min-w-0 pt-[21.335px] pr-[12px]">
                                <span className={`font-semibold ${tableMainTextClassName}`}>{centerUser.name}</span>
                            </span>
                            <span role="cell" className="flex min-w-0 pt-[22.335px] pr-[12px]">
                                <span className={tableSubTextClassName}>{centerUser.email ?? addHyphen(centerUser.contact)}</span>
                            </span>
                            <span role="cell" className="flex min-w-0 flex-col gap-[3px] pt-[13.085px] pr-[12px]">
                                <span className={`font-semibold ${tableMainTextClassName}`}>{getMembershipLabel(centerUser)}</span>
                                <span className={tableSubTextClassName}>{formatDate(centerUser.joined_on, '.').slice(2)} 가입</span>
                            </span>
                            {centerUser.pt_ticket === null ? (
                                <span role="cell" className="flex min-w-0 flex-col gap-[3px] pt-[13.085px] pr-[12px]">
                                    <span className={`font-semibold ${tableMainTextClassName}`}>{EMPTY_CELL_LABEL}</span>
                                    <span className={tableSubTextClassName}>{EMPTY_CELL_LABEL}</span>
                                </span>
                            ) : (
                                <span role="cell" className="flex min-w-0 items-center gap-[7px] pt-[11.33px] pr-[12px]">
                                    <TrainerInitialCircle name={centerUser.pt_ticket.trainer.name} weightClassName="font-semibold"/>
                                    <span className="flex min-w-0 flex-col gap-[2px]">
                                        <span className={`font-semibold ${tableMainTextClassName}`}>{centerUser.pt_ticket.trainer.name}</span>
                                        <span className={tableSubTextClassName}>{formatPtProgress(centerUser.pt_ticket)}</span>
                                    </span>
                                </span>
                            )}
                            <span role="cell" className="flex min-w-0 flex-col gap-[3px] pt-[13.745px] pr-[12px]">
                                <span className={`pl-[1.3px] font-bold ${tableMainTextClassName}`}>{centerUser.check_in_count}회</span>
                                <span className={tableSubTextClassName}>{centerUser.last_checked_in_at === null ? EMPTY_CELL_LABEL : formatLastVisit(centerUser.last_checked_in_at)}</span>
                            </span>
                            <span role="cell" className="min-w-0 pt-[22px]">
                                <OwnerDotBadge label={FormatUserStatus[centerUser.status]} tone={statusBadgeTones[centerUser.status]} className={tableDotBadgeClassName} dotClassName={tableDotBadgeDotClassName}/>
                            </span>
                            <span role="cell" className="flex min-w-0 justify-center pt-[21.585px]">
                                {centerUser.user_id === null && (
                                    <span className="flex h-[24px] items-center justify-center rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-brand-primary)] px-[8px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]">
                                        연동필요
                                    </span>
                                )}
                                {centerUser.user !== null && centerUser.user.deleted_at !== null && <AppWithdrawnBadge/>}
                            </span>
                            <span role="cell" className="flex gap-[6px] pt-[17.33px] pl-[14px]">
                                <button
                                    type="button"
                                    aria-label={`${centerUser.name} 메시지`}
                                    aria-haspopup="dialog"
                                    onClick={() => openMessagePanel(centerUser)}
                                    className={rowIconButtonClassName}
                                >
                                    <ThemeImg className="size-[16px]" src="/images/owner-common/icon_message.svg" darkSrc="/images/owner-common/icon_message_dark.svg" width={16} height={16} alt=""/>
                                </button>
                                <UserRowMenu
                                    userName={centerUser.name}
                                    isOpen={menuUserId === centerUser.id}
                                    onOpen={() => setMenuUserId(centerUser.id)}
                                    onClose={closeMenu}
                                    onEdit={() => openEditModal(centerUser)}
                                    onDelete={() => confirmDelete(centerUser)}
                                    isDeleting={deleteMutation.isPending}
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

            <UserFormModal mode={userFormModes.add} isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}/>
            <UserFormModal mode={userFormModes.edit} isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} centerUser={editingCenterUser}/>
            <UserMessagePanel isOpen={isMessagePanelOpen} onClose={closeMessagePanel} centerUser={messageUser}/>
        </>
    );
}
