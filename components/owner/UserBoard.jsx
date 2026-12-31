'use client';

import OwnerEmptyState from "@/components/owner/OwnerEmptyState";
import {useCallback, useRef, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import AppWithdrawnBadge from "@/components/owner/AppWithdrawnBadge";
import OwnerStatusTabs from "@/components/owner/OwnerStatusTabs";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import OwnerSortLabel, {getSortParam} from "@/components/owner/OwnerSortLabel";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import {OwnerRowCheckbox, OwnerTableHeadRow} from "@/components/owner/OwnerTableParts";
import UserRowMenu from "@/components/owner/UserRowMenu";
import UserFormModal, {userFormModes} from "@/components/owner/UserFormModal";
import MemberImportModal, {MemberImportConsent} from "@/components/owner/MemberImportModal";
import UserMessagePanel from "@/components/owner/UserMessagePanel";
import UserDetailPanel from "@/components/owner/UserDetailPanel";
import useOwnerCenterUserSummaryQuery, {invalidateOwnerCenterUsers} from "@/hooks/useOwnerCenterUserSummaryQuery";
import useQueryForm from "@/hooks/useQueryForm";
import useListPageClamp from "@/hooks/useListPageClamp";
import useTableRowSelection from "@/hooks/useTableRowSelection";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";
import {FormatUserStatus, UserStatus} from "@/enums/statuses";
import {EMPTY_CELL_LABEL, NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatDate, formatLastVisit, formatListCountLabel} from "@/lib/util/utils";
import TrainerInitialCircle from "@/components/owner/TrainerInitialCircle";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {
    badgeTones,
    borderColorClassName,
    cardClassName,
    labelSmallClassName,
    primaryTextClassName,
    rowIconButtonClassName,
    surfaceClassName,
    tableDotBadgeClassName,
    tableDotBadgeDotClassName,
    tableHeaderLabelClassName,
    tableMainTextClassName,
    tableSelectedRowClassName,
    tableSubTextClassName,
} from "@/components/owner/ownerClassNames";

// 회원 관리 목록 카드(상태 탭, 이름 검색, 정렬, 일괄 연동, 회원 추가, 회원 표, 페이지 번호)와 띄우는 모달, 패널, 메뉴
// Figma 회원 관리01(1:2556), 다크(31:35232)
// 상태 탭, 검색어, 페이지는 주소(?status=, ?word=, ?page=)에 둬서 뒤로가기, 새로고침에도 남고, 그대로 회원 표 조회에 넘긴다 (11 화면별 API 106)
//   탭 인원: GET /api/owner/center-users/summary 의 total_count, status_counts (숫자 카드와 같은 쿼리). 표: GET /api/owner/center-users (status, word, page. 10명씩)
//   받기 전과 탭, 검색어, 페이지를 바꿔 새로 받는 동안에는 탭 숫자, 표 행, 인원 글자 자리에 스켈레톤을 둔다. 받지 못하면 그 자리를 비운다
//   주소에 없는 상태 값은 전체, 1보다 작은 페이지는 1 로 본다. 마지막 페이지의 마지막 회원을 지워 그 페이지가 비면(주소로 마지막보다 큰 페이지를 연 경우도) 마지막 페이지로 옮긴다
//   검색어는 서버 규칙(word max 50)에 맞춰 50자까지 쓴다
// 상태 탭은 Figma 에 고른 모습(전체)과 고르지 않은 모습이 있어 눌러 고를 수 있게 한다
//   Figma 탭은 글자마다 양옆 간격이 달라(20.69 ~ 35.47px) 첫 탭 값(안쪽 여백 8.985px, 탭 사이 5.015px)으로 맞췄다. 개수가 API 값이라 폭을 고정하지 않는다
//   탭과 뱃지 이름은 회원 상태 공용 이름(FormatUserStatus)이라 Figma '휴먼' 이 '휴면' 으로 나온다 (설계 11 프론트 연동 1, 대표-6)
// 정렬(가입일 ↓)은 서버 sort 를 쓴다. 바꾸면 첫 페이지로 가고 고른 회원을 비운다
// 회원 고르기 칸(머리, 행)은 Figma 에 고른 모습이 없어 시안 A(브랜드 색 바탕에 흰 체크, 고른 행은 옅은 브랜드 색 바탕)로 그린다 (사용자 결정 12-10, OwnerTableParts)
//   전체 고르기 칸은 지금 페이지 회원을 모두 고르고 풀며, 일부만 고르면 일부 선택 모습이다. 탭, 검색어, 페이지를 바꾸면 고른 회원을 비운다
// 일괄 연동 (Figma 14 회원 / 일괄 연동, 일부 연동 실패): 고른 회원 가운데 연동필요(앱 계정과 이어지지 않은) 회원을 확인 모달로 묻고 바로 잇는다. POST /api/owner/center-users/link-now (ids)
//   서버는 연락처가 같고 이 헬스장에 정보 제공 동의를 한 앱 회원만 잇는다. 못 이은 회원이 있으면 첫 회원의 이유를 알리고 [회원 정보 확인] 으로 그 회원 수정 모달을 연다
//   그 창을 닫으면 바로 잇지 못한 회원(NEED_REQUEST: 가입이나 동의가 없음)에게 연동 요청 문자를 보낼지 묻는다. POST /api/owner/center-users/link-requests (ids)
//   고른 회원에 연동필요 회원이 없으면 묻지 않고 알림만 띄운다. 바로 잇는 경로가 없는 서버에서는 문자 발송만 한다
//   서버는 같은 회원에게 24시간에 한 번만 보내고(정해야할것 11-M) 보낼 때 연동 여부를 다시 봐서, 보낸 인원(sent_count)이 연동필요 인원보다 적으면 빠진 인원을 알림에 적는다
//   모두 빠지면 서버 거절 문구('연동 요청을 보낼 회원이 없습니다.')가 알림으로 뜬다
//   문자를 보내도 명부 행은 바뀌지 않아 다시 받는 목록은 없고, 보내면 고른 회원을 비운다
// 표 칸 값 (설계 11 프론트 연동 7)
//   회원: 이름. 연락처: 이메일. 이메일이 없으면 가운데를 가린 휴대폰(010-****-3728)을 둔다. 전체 번호는 회원 수정 모달에서 본다
//   회원권 / 가입일: PT 이용권이 있으면 그 이름, 없으면 회원권 이름, 둘 다 없으면 '—', 아래 줄 '24.11.02 가입'
//   담당 트레이너: PT 이용권의 트레이너(수정본은 이름 앞에 이름 첫 글자 원)와 '18/24 진행'(다 쓰면 완료), 없으면 '—'. 방문 수: 체크인 수와 마지막 체크인 때('오늘 18:30', '어제 19:00', '10일 전', 없으면 '—')
//   상태 뱃지는 회원 상태, 연동필요는 앱 계정과 이어지지 않은 회원(user_id 없음)이다
//   앱을 탈퇴한 회원(user.deleted_at 있음)은 연동필요 자리에 회색 '앱 탈퇴' 뱃지를 둔다 (사용자 지시 12-11, 정해야할것 확정된 것 16-9)
//     7일 안에 계정을 복구할 수 있어 명부 행과 회원 연결(user_id)이 남는다. 회원권은 남아 센터는 다닐 수 있어 회원 상태 뱃지와 회원권은 그대로 둔다
// 이동, 띄우기
//   회원 추가 → 회원 추가 모달(1:13673). Figma 는 화면 이동(NAVIGATE)이지만 모달 모양이라 가운데 모달로 띄운다 (UserFormModal)
//   행 메시지 아이콘 → 메시지 패널(1:15136). Figma 는 첫 행에만 걸었지만 같은 버튼이라 모든 행에 건다 (UserMessagePanel)
//     앱을 탈퇴한 회원은 패널에서 지난 대화만 보이고 입력칸이 막힌다 (UserMessagePanel)
//   행 더보기(⋯) → 수정·삭제 메뉴(1:3413) → 수정하기 → 회원 수정 모달(1:13746), 삭제하기 → 공용 확인 모달로 한 번 묻고 삭제 (사용자 지시 12-01). Figma 연결은 없다 (UserRowMenu)
// 표 행끼리 다르게 그린 것
//   상태 뱃지: 휴먼 행만 높이 24px, 1px 왼쪽에 그렸다. 다른 행(높이 19.33px)과 같게 맞춘다. 높이, 여백은 결제 내역과 같은 tableDotBadgeClassName 이다
//   방문 수: 정태우 행에만 숫자 뒤에 빈 막대(56x6, 밝은 시안 #fbfbfb, 다크 #1c1c1c)가 있어 다른 행처럼 그리지 않는다
//   회원 정보 요청 뱃지: 행마다 위치가 0.33px 씩 달라(21.255 ~ 21.995px) 가장 많은 값 중 앞 행 값(21.585px)으로 둔다
// Figma 표는 머리 칸 글자 대부분을 마지막 행 안에 겹쳐 그렸다. 글자 자리를 표 칸으로 옮겨 그린다

// 상태 탭. 전체는 주소에 값을 두지 않는다. getCount 는 탭 숫자다
const statusTabs = [
    {key: '', label: '전체', getCount: summary => summary.total_count},
    ...[UserStatus.ACTIVE, UserStatus.EXPIRING, UserStatus.EXPIRED, UserStatus.DORMANT].map(status => ({
        key: status,
        label: FormatUserStatus[status],
        getCount: summary => summary.status_counts[status],
    })),
];

// 상태 뱃지 색. 다크 시안은 네 상태 모두 밝은 시안과 다른 색이다. 만료 색은 이 화면에만 있다
const statusBadgeTones = {
    [UserStatus.ACTIVE]: badgeTones.success,
    [UserStatus.EXPIRING]: badgeTones.warning,
    [UserStatus.EXPIRED]: {
        className: 'bg-[var(--prot-color-supporting-ef4444-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-feedback-errorSurface)] dark:text-[color:var(--prot-dark-text-primary)]',
        dotClassName: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
    },
    [UserStatus.DORMANT]: badgeTones.inactive,
};

// 한 페이지 행 수 (서버 기본 10). 받기 전 스켈레톤 행 수도 같다
const skeletonRowCount = 10;

// 표 칸 자리 (카드 테두리 안쪽 기준). Figma 1440 화면에서 고르기 49.81px, 회원 248.16px, 회원권 160.03px, 담당 트레이너 152px, 방문 수 173px, 상태 77.36px, 회원 정보 요청 152.89px, 버튼 128.75px
// 글자 칸은 화면 폭을 따라 같은 비율로 늘고 준다
// Figma 수정본은 회원 칸(248.16px)을 회원(105px)과 이메일(143.16px)로 나눴다
const columnsClassName = 'grid grid-cols-[49.81px_minmax(0,105fr)_minmax(0,143.16fr)_minmax(0,160.03fr)_minmax(0,152fr)_minmax(0,173fr)_77.36px_minmax(0,152.89fr)_128.75px]';

const rowClassName = `h-[62.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

// 회원권 칸 위 줄. PT 이용권이 있으면 그 이름, 없으면 회원권 이름
const getMembershipLabel = (centerUser) => {
    if (centerUser.pt_ticket !== null) return centerUser.pt_ticket.name;
    if (centerUser.membership !== null) return centerUser.membership.name;
    return EMPTY_CELL_LABEL;
};

// 담당 트레이너 칸 아래 줄 '18/24 진행', 다 쓰면 '24/24 완료'
const formatPtProgress = (ptTicket) => `${ptTicket.used_count}/${ptTicket.lesson_count} ${ptTicket.used_count === ptTicket.lesson_count ? '완료' : '진행'}`;

const sortOptions = [
    {value: '', label: '가입일 최신순', text: '가입일 ↓'},
    {value: 'oldest', label: '가입일 오래된순', text: '가입일 ↑'},
    {value: 'name', label: '이름순'},
    {value: 'expiring', label: '만료 임박순'},
];

export default function UserBoard({className = ''}) {
    const {form, setForm, clearForm, searchTerm, onWordChange, search} = useQueryForm({status: '', sort: '', page: 1});
    const queryClient = useQueryClient();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [editingCenterUser, setEditingCenterUser] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isMessagePanelOpen, setIsMessagePanelOpen] = useState(false);
    // 메시지 패널의 회원. 닫히는 동안에도 내용이 남게 닫을 때 비우지 않는다
    const [messageUser, setMessageUser] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [detailUser, setDetailUser] = useState(null);
    const [menuUserId, setMenuUserId] = useState(null);

    // 주소에 없는 상태 값이 들어오면 전체를 고른다
    const selectedStatus = statusTabs.some(tab => tab.key === form.status) ? form.status : '';
    const page = Math.max(form.page, 1);
    const listParams = {...form, status: selectedStatus, sort: getSortParam(sortOptions, form.sort), page};

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const summaryQuery = useOwnerCenterUserSummaryQuery();
    const listQuery = useQuery({
        queryKey: ['owner', 'center-users', 'list', listParams],
        queryFn: () => ownerCenterUsersApi.index(listParams).then(response => response.data),
    });
    // 마지막 페이지보다 뒤 페이지라 비었으면 마지막 페이지로 옮기는 동안 스켈레톤을 둔다
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    // 탭, 검색어, 페이지를 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 행 대신 스켈레톤을 둔다
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const centerUsers = listQuery.data === undefined ? null : listQuery.data.data;
    // 고른 회원. 표에 행이 보일 때만 고를 수 있고, 탭, 검색어, 페이지가 바뀌면 비운다
    const selection = useTableRowSelection(isListLoading ? null : centerUsers, JSON.stringify(listParams));

    const linkButtonRef = useRef(null);

    // 일괄 연동 요청 문자 발송. 실패 문구(연동 요청을 보낼 회원이 없습니다 등)는 axiosInstance 가 알림으로 띄운다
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

    // 문자를 보낼 회원을 알리고 한 번 묻는다. 확인 화면은 Figma 에 없다
    const requestLink = async (centerUsersToRequest) => {
        const isConfirmed = await showConfirm({
            title: '연동 요청 문자를 발송할까요?',
            description: `연동이 필요한 ${centerUsersToRequest.length}명에게 PROT 앱 연동 요청 문자가 발송돼요. 같은 회원에게는 24시간에 한 번만 발송돼요.`,
            detail: `대상 ${centerUsersToRequest.length}명 · ${centerUsersToRequest.map(centerUser => centerUser.name).join(', ')}`,
            confirmLabel: '발송하기',
        });

        if (isConfirmed) linkMutation.mutate({ids: centerUsersToRequest.map(centerUser => centerUser.id), linkNeededCount: centerUsersToRequest.length});
    };

    // 바로 잇기. 실패 문구는 아래에서 직접 띄운다
    const linkNowMutation = useMutation({
        mutationFn: (centerUsersToLink) => ownerCenterUsersApi.linkNow({ids: centerUsersToLink.map(centerUser => centerUser.id)}, {skipAlert: true}).then(response => response.data.data),
        onSuccess: async (result, centerUsersToLink) => {
            selection.clear();
            invalidateOwnerCenterUsers(queryClient);
            const failures = result.results.filter(row => !['LINKED', 'ALREADY'].includes(row.status));
            const title = `${result.linked_count}명을 연동했습니다`;

            if (failures.length === 0) {
                showAlert({title});
                return;
            }

            const first = failures[0];
            const opensEdit = await showConfirm({
                title,
                description: `${first.name} 회원: ${first.message}${failures.length > 1 ? `\n그 밖에 ${failures.length - 1}명도 연동하지 못했어요.` : ''}`,
                confirmLabel: '회원 정보 확인',
            });

            if (opensEdit) {
                openEditModal(centerUsersToLink.find(centerUser => centerUser.id === first.id));
                return;
            }

            const requestable = failures.filter(row => row.status === 'NEED_REQUEST').map(row => centerUsersToLink.find(centerUser => centerUser.id === row.id));
            if (requestable.length > 0) requestLink(requestable);
        },
        onError: (error, centerUsersToLink) => {
            if ([404, 405].includes(error.response?.status)) {
                requestLink(centerUsersToLink);
                return;
            }
            showAlert({title: error.response?.data?.message ?? '연동하지 못했습니다. 잠시 후 다시 시도해 주세요.'});
        },
    });

    const linkSelected = async () => {
        const centerUsersToLink = selection.selectedRows.filter(centerUser => centerUser.user_id === null);

        if (centerUsersToLink.length === 0) {
            showAlert({title: '연동이 필요한 회원을 선택해주세요', description: '연동필요로 표시된 회원만 연동할 수 있어요.'});
            return;
        }

        const isConfirmed = await showConfirm({
            title: '선택한 회원을 연동할까요?',
            description: '연락처가 같고 정보 제공에 동의한 회원 계정에 센터 이용 정보를 연결합니다.',
            detail: `선택 ${centerUsersToLink.length}명 · ${centerUsersToLink.map(centerUser => centerUser.name).join(', ')}`,
            confirmLabel: '연동하기',
            cancelLabel: '취소',
        });

        if (isConfirmed) linkNowMutation.mutate(centerUsersToLink);
    };

    // 회원을 지우면 회원 수, 표와 왼쪽 메뉴 회원 수, 대시보드 KPI 를 다시 받는다. 예정된 수업이 있으면 서버 문구가 알림으로 뜬다
    const deleteMutation = useMutation({
        mutationFn: (centerUserId) => ownerCenterUsersApi.destroy(centerUserId),
        onSuccess: () => invalidateOwnerCenterUsers(queryClient),
    });

    // 지우기 전에 공용 확인 모달로 한 번 묻는다. 확인 화면은 Figma 에 없다 (사용자 지시 12-01)
    const confirmDelete = async (centerUser) => {
        const isConfirmed = await showConfirm({
            title: `${centerUser.name} 회원을 삭제할까요?`,
            description: '삭제 전 남은 이용권과 예약 내역을 확인해 주세요.',
            confirmLabel: '삭제하기',
            cancelLabel: '취소',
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

    const openDetail = centerUser => {
        setDetailUser(centerUser);
        setIsDetailOpen(true);
    };

    const openEditModal = centerUser => {
        setEditingCenterUser(centerUser);
        setIsEditModalOpen(true);
    };

    const tabs = statusTabs.map(tab => ({
        key: tab.key,
        // 인원을 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 탭 이름만 둔다
        label: summaryQuery.isLoading ? <>{tab.label}<CountSkeleton/></> : (summaryQuery.data === undefined ? tab.label : `${tab.label} ${tab.getCount(summaryQuery.data)}`),
    }));

    return (
        <>
            {/* 카드. 다크 시안은 그림자가 없다 */}
            <section aria-label="회원 목록" className={`${cardClassName} ${className}`}>
                {/* 도구 줄. Figma 는 카드 위 테두리에 0.25px 걸쳐 그렸다. 다크 시안은 아래 선이 border/control 이다 */}
                <div className="-mt-[0.245px] flex min-h-[68px] flex-wrap items-start justify-between gap-x-[12px] border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[10.12px] pl-[19.48px] dark:border-[var(--prot-dark-border-control)]">
                    {/* 상태 탭. 고른 탭만 흰 칸으로 감싼다. Figma 수정본은 고르지 않은 탭 글자 사이가 탭마다 달라 첫 두 탭 글자 사이(23.97px)로 맞췄다 */}
                    <OwnerStatusTabs
                        label="회원 상태"
                        tabs={tabs}
                        selectedKey={selectedStatus}
                        onSelect={selectStatus}
                        className="mt-[16px] items-center gap-[7.97px] p-[4px]"
                        tabClassName="gap-[4px] px-[8px]"
                    />

                    {/* 창이 좁아 검색칸이 눌리면 아래 줄로 내린다 */}
                    <div className="mt-[16.66px] mb-[12px] flex min-w-0 grow basis-[500px] items-center justify-end gap-[var(--prot-shared-itemspacing-6,6px)]">
                        <OwnerSearchForm label="회원 이름 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={NAME_SEARCH_WORD_MAX_LENGTH}/>
                        <OwnerSortLabel options={sortOptions} value={form.sort} onChange={sort => setForm({sort, page: 1})}/>
                        {/* 회원 엑셀 일괄 등록. 테두리와 글자는 정렬 표시와 같은 색이다 */}
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            aria-expanded={isImportModalOpen}
                            onClick={() => setIsImportModalOpen(true)}
                            className={`flex h-[39px] flex-none cursor-pointer items-center justify-center rounded-[10px] border px-[14.5px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}
                        >
                            엑셀 일괄 등록
                        </button>
                        {/* 일괄 연동 (PROT / Controls Kind=Secondary). 일괄 연동, 회원 추가 글자는 Figma 수정본 대로 Label small SemiBold(12px)이고 글자 양옆이 테두리 포함 16px 다. 보내는 동안은 다시 누를 수 없다
                            대시보드 시작 가이드 코치마크가 회원 등록 단계에서 일괄 연동, 회원 추가 버튼을 함께 짚는다 (data-owner-guide, ownerStartGuide.js) */}
                        <button
                            ref={linkButtonRef}
                            type="button"
                            data-owner-guide="user-add"
                            aria-haspopup="dialog"
                            disabled={linkMutation.isPending || linkNowMutation.isPending}
                            onClick={linkSelected}
                            className={`flex h-[39px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-[var(--prot-color-brand-primary)] px-[15px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${surfaceClassName}`}
                        >
                            일괄 연동
                        </button>
                        {/* 회원 추가 (PROT / Controls Kind=Add trailing) */}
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
                        {/* Figma 회원 머리 글자만 행 글자보다 0.33px 왼쪽, 다른 머리 글자보다 0.085px 위(14.16px)에 있다 */}
                        <span role="columnheader" className={`relative -left-[0.33px] mt-[14.16px] pr-[12px] ${tableHeaderLabelClassName}`}>회원</span>
                        <span role="columnheader" className={`mt-[14.16px] pr-[12px] ${tableHeaderLabelClassName}`}>연락처</span>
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
                            {/* 회원, 이메일 칸의 한 줄 */}
                            <span role="cell" className="pt-[24.335px] pr-[12px]"><Skeleton className="h-[14px] w-[48px] rounded-[4px]"/></span>
                            <span role="cell" className="pt-[24.335px] pr-[12px]"><Skeleton className="h-[12px] w-[80%] rounded-[4px]"/></span>
                            {/* 회원권, 담당 트레이너(이름 첫 글자 원), 방문 수 칸의 두 줄 */}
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
                        (form.word === '' && selectedStatus === ''
                            ? <EmptyNotice className="px-[19.48px] py-[20px]">아직 등록한 회원이 없어요</EmptyNotice>
                            : <OwnerEmptyState title="일치하는 회원이 없습니다" description="다른 이름으로 검색해 주세요." actionLabel="검색 초기화" onAction={clearForm}/>)
                    )}

                    {!isListLoading && centerUsers !== null && centerUsers.map(centerUser => (
                        <div key={centerUser.id} role="row" className={`${rowClassName} ${selection.isSelected(centerUser.id) ? tableSelectedRowClassName : ''}`}>
                            <OwnerRowCheckbox label={`${centerUser.name} 고르기`} isChecked={selection.isSelected(centerUser.id)} onToggle={() => selection.toggle(centerUser.id)}/>
                            {/* 이름, 이메일, 회원권 이름은 API 값이라 칸 폭을 넘으면 말줄임한다 (표 글자 클래스의 truncate). Figma 수정본은 이름과 이메일이 행 가운데 높이의 한 줄이다 */}
                            <span role="cell" className="flex min-w-0 pt-[21.335px] pr-[12px]">
                                <button type="button" aria-haspopup="dialog" aria-label={`${centerUser.name} 상세`} onClick={() => openDetail(centerUser)} className="flex min-w-0 cursor-pointer">
                                    <span className={`font-semibold ${tableMainTextClassName}`}>{centerUser.name}</span>
                                </button>
                            </span>
                            <span role="cell" className="flex min-w-0 pt-[22.335px] pr-[12px]">
                                <span className={tableSubTextClassName}>{centerUser.email ?? centerUser.contact?.replace(/\D/g, '').replace(/^(02|\d{3})\d+(\d{4})$/, '$1-****-$2')}</span>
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
                                // Figma 수정본 담당 트레이너 묶음(986): 이름 첫 글자 원(26px)과 이름, 진행 두 줄을 7px 간격으로 둔다
                                <span role="cell" className="flex min-w-0 items-center gap-[7px] pt-[11.33px] pr-[12px]">
                                    <TrainerInitialCircle name={centerUser.pt_ticket.trainer.name} weightClassName="font-semibold"/>
                                    <span className="flex min-w-0 flex-col gap-[2px]">
                                        <span className={`font-semibold ${tableMainTextClassName}`}>{centerUser.pt_ticket.trainer.name}</span>
                                        <span className={tableSubTextClassName}>{formatPtProgress(centerUser.pt_ticket)}</span>
                                    </span>
                                </span>
                            )}
                            {/* Figma 방문 횟수 글자만 아래 글자보다 1.3px 오른쪽에 있다 */}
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
                                {/* 앱과 이어진 회원만 user 가 있다 (연동필요 회원은 null) */}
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
                                    pauseHref={`/owner/pauses?center_user_id=${centerUser.id}`}
                                    onMessage={() => openMessagePanel(centerUser)}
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

                {/* 인원과 페이지 번호. 페이지 번호는 카드 가운데, 인원 글자는 그보다 3px 위에 있다. 받기 전에는 인원 글자 자리에 스켈레톤을 둔다 */}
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
            <MemberImportModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={body => ownerCenterUsersApi.importRows(body)}
                onImported={() => invalidateOwnerCenterUsers(queryClient)}
                scopeKey="current"
                // 창이 닫힌 뒤 일괄 연동 버튼을 짚는다
                onLink={() => setTimeout(() => linkButtonRef.current?.focus({focusVisible: true}), 100)}
                footer={<MemberImportConsent isOpen={isImportModalOpen}/>}
            />
            <UserDetailPanel isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} centerUser={detailUser} onOpenMessage={openMessagePanel}/>
            {/* 회원 상세에서 연 메시지 패널이 그 위에 떠야 해서 뒤에 둔다 */}
            <UserMessagePanel isOpen={isMessagePanelOpen} onClose={closeMessagePanel} centerUser={messageUser}/>
        </>
    );
}
