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
import TrainerSatisfactionModal from "@/components/owner/TrainerSatisfactionModal";
import TrainerInviteDialog from "@/components/owner/TrainerInviteDialog";
import TrainerDetailPanel from "@/components/owner/TrainerDetailPanel";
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
import {formatDate, formatListCountLabel, formatNullableContact, formatNumber, getNameInitial, isRejectedWith} from "@/lib/util/utils";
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

// 트레이너 관리 목록 카드(상태 탭, 이름 검색, 트레이너 표, 페이지 번호)와 띄우는 메뉴, 모달, 패널
// Figma 트레이너 관리01(1:2972), 다크(31:35846)
// 상태 탭, 검색어, 페이지는 주소(?status=, ?word=, ?page=)에 둬서 뒤로가기, 새로고침에도 남고, 그대로 트레이너 표 조회에 넘긴다 (11 화면별 API 110)
//   탭 인원: GET /api/owner/center-trainers/summary 의 total_count, status_counts (전체 트레이너 카드와 같은 쿼리). 표: GET /api/owner/center-trainers (status, word, page. 10명씩)
//   받기 전과 탭, 검색어, 페이지를 바꿔 새로 받는 동안에는 탭 숫자, 표 행, 인원 글자 자리에 스켈레톤을 둔다. 받지 못하면 그 자리를 비운다
//   주소에 없는 상태 값은 전체, 1보다 작은 페이지는 1 로 본다. 마지막 페이지의 마지막 트레이너를 지워 그 페이지가 비면(주소로 마지막보다 큰 페이지를 연 경우도) 마지막 페이지로 옮긴다
//   검색어는 서버 규칙(word max 50)에 맞춰 50자까지 쓴다
// 상태 탭은 Figma 에 고른 모습(전체)과 고르지 않은 모습이 있어 눌러 고를 수 있게 한다
//   Figma 탭은 글자마다 양옆 간격이 달라 첫 탭 값(안쪽 여백 12.985px)과 둘째 탭 자리에서 구한 탭 사이(14.375px)로 맞췄다. 개수가 API 값이라 폭을 고정하지 않는다
//   탭과 뱃지 이름은 소속 상태 공용 이름(FormatCenterTrainerStatus)이라 Figma 탭 '퇴직' 은 뱃지와 같은 '퇴사' 로 나온다 (설계 11 프론트 연동 1)
// 표 칸 값 (설계 11 프론트 연동 10)
//   트레이너: 이름 첫 글자 아바타와 이름. 이메일: 트레이너 계정에 이메일이 없어 Figma 수정본 이메일 칸에 하이픈을 붙인 휴대폰을 쓴다 (정해야할것 11-R)
//   트레이너 초대(Figma 수정본): 검색칸 옆 버튼이 헬스장 가입 코드를 보여 주는 트레이너 초대 모달(TrainerInviteModal)을 띄운다
//   입사일: '3년차'(tenure_years), '24.11.02 입사'(joined_on). 담당 회원: '30명'(user_count), 이번 달 증감 '+2', '-1'(user_change_count, 0 이상이면 +)
//   1회 PT 매출: '1,800,000'(single_pt_amount), '20건'(single_pt_count). 상태 뱃지는 소속 상태다
//   앱을 탈퇴한 트레이너(트레이너앱 탈퇴나 관리자 탈퇴 처리, trainer.deleted_at 있음)는 상태 칸의 소속 상태 뱃지 오른쪽에 회색 '앱 탈퇴' 뱃지를 둔다
//     소속 행이 남아 표에 있고 소속 상태는 그대로 둔다. 회원 관리 표의 앱 탈퇴 회원과 같은 방식이다 (사용자 지시 12-11, 정해야할것 확정된 것 대표연동-11 일부)
// 트레이너 고르기 칸(머리, 행)은 Figma 에 고른 모습이 없어 회원 관리 표와 같이 시안 A 로 그린다 (사용자 결정 12-10, OwnerTableParts)
//   고른 트레이너로 하는 동작(일괄 처리 버튼)은 Figma 에 없어 고르기만 된다. 탭, 검색어, 페이지를 바꾸면 고른 트레이너를 비운다
// 이동, 띄우기 (Figma 연결은 모두 없다. 섹션 설명: 트레이너 관리 → 더보기 → 정보 수정)
//   행 더보기(⋯) → 트레이너_ 더보기 시 메뉴(1:3417, TrainerRowMenu)
//     수정하기 → 트레이너 정보 수정 모달(1:13629, TrainerFormModal), 삭제하기 → 공용 확인 모달로 한 번 묻고 센터에서 삭제 (사용자 지시 12-01)
//     수업일지 확인 → 그 트레이너의 회원 리스트 패널(1:13371) → 회원 카드 → 회원별 정보 및 일지 확인 패널(1:13556) → 메시지 → 회원 관리03_메시지(1:15136)
//       회원별 정보의 PT 내역 카드 → 수업일지 패널(LessonJournalPanel). Figma 에 수업일지 화면이 없어 정한 기본안이다 (사용자 지시 12-10, 정해야할것 대표-15)
//       회원별 정보의 작성된 루틴 확인 → 작성된 루틴 패널(TrainerUserRoutinePanel). Figma 에 대표 웹 루틴 화면이 없어 정한 기본안이다 (사용자 결정 12-11, 정해야할것 대표-16)
//       두 패널은 회원별 정보 패널 위 같은 자리에 뜬다. 키보드로 가려진 회원별 정보 패널의 버튼을 눌러 다른 하나를 열면 먼저 열린 패널 밑에 깔려서, 하나를 열 때 다른 하나를 닫는다
//   행 메시지 아이콘 → 그 트레이너와의 대화 패널. Figma 에 시안이 없어 회원 관리 메시지 패널과 같은 틀(OwnerConversationPanel)로 띄운다 (12 화면별 API 115)
//     제목은 "{이름} 트레이너" 이고 부제와 빠른 답장이 없다. 메시지가 없으면 '{이름} 트레이너와 주고받은 메시지가 없어요'
//     앱을 탈퇴한 트레이너는 지난 대화만 보이고 입력칸이 막힌다. 입력칸에 '앱을 탈퇴한 트레이너에게는 보낼 수 없어요' 를 둔다
// 회원 리스트 패널은 Figma 에 닫는 요소가 없어서, 패널 밖(딤)을 누르거나 Esc 를 누르면 닫는다 (SidePanel closeOnDimClick)
// 표 행끼리 다르게 그린 것
//   아바타: 박서연 행만 분홍 그라데이션이다. 다른 행(avatar/background #646464)과 같게 맞춘다 (다크 시안은 모든 행이 같다)
//   상태 뱃지: 정태우 행 활동중만 바탕이 다르다(밝은 시안 #f2f2f2, 다크 surface/elevated). 많은 쪽 값으로 맞춘다
//   상태 뱃지: 퇴사 뱃지 두 개만 53px 상자 안 45px 폭으로 줄여 그려 글자 오른쪽 여백이 6px 이다. 다른 뱃지처럼 양옆 8px 로 그리고 가운데를 같게 둔다
//   상태 뱃지: 김재현 행만 뱃지가 2.6px 위, 노수민 행만 0.33px 위에 있다. 많은 행 값(행 위에서 22px)으로 맞춘다
//   담당 회원: 정태우 행에만 숫자 뒤에 빈 막대(56x6, 밝은 시안 #fbfbfb, 다크 #1c1c1c)가 있어 다른 행처럼 그리지 않는다
// Figma 표는 머리 칸 글자와 입사일, 담당 회원, 1회 PT 매출 칸 글자를 마지막 행 안에 겹쳐 그렸다. 글자 자리를 표 칸으로 옮겨 그린다

// 상태 탭. 전체는 주소에 값을 두지 않는다. getCount 는 탭 숫자다
const statusTabs = [
    {key: '', label: '전체', getCount: summary => summary.total_count},
    ...Object.values(CenterTrainerStatus).map(status => ({
        key: status,
        label: FormatCenterTrainerStatus[status],
        getCount: summary => summary.status_counts[status],
    })),
];

// 상태 뱃지 색. 다크 시안은 세 상태 모두 밝은 시안과 다른 색이다
const statusBadgeTones = {
    [CenterTrainerStatus.ACTIVE]: badgeTones.success,
    [CenterTrainerStatus.ON_LEAVE]: badgeTones.warning,
    [CenterTrainerStatus.RESIGNED]: badgeTones.inactive,
};

// 트레이너와 대화 패널의 입력칸을 막을 때 둘 안내. 대화 열기 응답의 trainer(탈퇴한 트레이너도 온다)로 앱 탈퇴를 본다 (OwnerConversationPanel)
const getTrainerSendBlockedText = (conversation) => (conversation.trainer.deleted_at === null ? null : '앱을 탈퇴한 트레이너에게는 보낼 수 없어요');

// 한 페이지 행 수 (서버 기본 10). 받기 전 스켈레톤 행 수도 같다
const skeletonRowCount = 10;

// 표 칸 자리 (카드 테두리 안쪽 기준). Figma 1440 화면에서 고르기 49.48px, 트레이너 248.49px, 입사일 127.31px, 담당 회원 170.79px,
// 1회 PT 매출 187.32px, 상태 243.86px, 버튼 114.75px. 글자 칸은 화면 폭을 따라 같은 비율로 늘고 준다
// Figma 수정본은 트레이너 칸(248.49px)을 트레이너(105px)와 이메일(143.49px)로 나눴다
// 트레이너 칸은 아바타(34px), 간격(10px), 오른쪽 여백(12px)을 빼면 이름 자리가 1440 화면에서도 50px 이 안 돼 네 글자 이름이 잘리고, 1280 화면에서는 세 글자도 잘려서 최소 120px 로 둔다 (퍼블리싱 결정 대표웹.md)
const columnsClassName = 'grid grid-cols-[49.48px_minmax(120px,105fr)_minmax(0,143.49fr)_minmax(0,127.31fr)_minmax(0,170.79fr)_minmax(0,187.32fr)_minmax(0,243.86fr)_114.75px]';

// 트레이너 초대 (PROT / Button Kind=Secondary, Size=Small). Figma 104x36, 12px 모서리, 글자 LabelSmall SemiBold 12px
const inviteButtonClassName = 'mt-[16px] flex h-[36px] flex-none cursor-pointer items-center justify-center rounded-[12px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const rowClassName = `h-[62.67px] items-start border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

// 행의 위 글자와 아래 작은 글자 칸. 두 줄 사이는 3px 이다
const cellClassName = 'flex min-w-0 flex-col gap-[3px] pr-[12px]';

// 담당 회원 이번 달 증감 '+2', '+0', '-1'
const formatUserChange = (count) => (count >= 0 ? `+${count}` : `${count}`);

const TRAINER_HAS_MEMBERS_MESSAGES = ['담당 회원의 PT 가 남아 있어 삭제할 수 없습니다.'];

export default function TrainerBoard({className = ''}) {
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({status: '', page: 1});
    const queryClient = useQueryClient();
    const [menuTrainerId, setMenuTrainerId] = useState(null);
    // 수정 모달, 회원 리스트, 회원별 정보, 대화 패널의 트레이너와 회원. 닫히는 동안에도 내용이 남게 닫을 때 비우지 않는다
    const [editingTrainer, setEditingTrainer] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [isSatisfactionOpen, setIsSatisfactionOpen] = useState(false);
    const [inboxTrainer, setInboxTrainer] = useState(null);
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

    const [detailTrainer, setDetailTrainer] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // 주소에 없는 상태 값이 들어오면 전체를 고른다
    const selectedStatus = statusTabs.some(tab => tab.key === form.status) ? form.status : '';
    const page = Math.max(form.page, 1);
    const listParams = {...form, status: selectedStatus, page};

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const summaryQuery = useOwnerCenterTrainerSummaryQuery();
    const listQuery = useQuery({
        queryKey: ['owner', 'center-trainers', 'list', listParams],
        queryFn: () => ownerCenterTrainersApi.index(listParams).then(response => response.data),
    });
    // 마지막 페이지보다 뒤 페이지라 비었으면 마지막 페이지로 옮기는 동안 스켈레톤을 둔다
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    // 탭, 검색어, 페이지를 바꿔 새 목록을 받는 동안(isPlaceholderData)에는 이전 행 대신 스켈레톤을 둔다
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const centerTrainers = listQuery.data === undefined ? null : listQuery.data.data;
    // 고른 트레이너. 표에 행이 보일 때만 고를 수 있고, 탭, 검색어, 페이지가 바뀌면 비운다
    const selection = useTableRowSelection(isListLoading ? null : centerTrainers, JSON.stringify(listParams));

    // 트레이너를 지우면 트레이너 표와 숫자, 왼쪽 메뉴 트레이너 수를 다시 받는다. 담당 회원의 PT 나 대기 중인 신청이 있으면 서버 문구가 알림으로 뜬다
    const deleteMutation = useMutation({
        mutationFn: (centerTrainerId) => ownerCenterTrainersApi.destroy(centerTrainerId, {}, {skipAlertMessages: TRAINER_HAS_MEMBERS_MESSAGES}),
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: ['owner', 'center-trainers']}),
            queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
        ]),
    });

    // 지우기 전에 공용 확인 모달로 한 번 묻는다. 확인 화면은 Figma 에 없다 (사용자 지시 12-01)
    const confirmDelete = async (centerTrainer) => {
        const isConfirmed = await showConfirm({
            title: '소속 트레이너에서 삭제할까요?',
            description: `${centerTrainer.trainer.name} 트레이너의 센터 관리 권한이 해제됩니다.`,
            confirmLabel: '삭제하기',
            cancelLabel: '취소',
        });

        if (isConfirmed) deleteMutation.mutate(centerTrainer.id, {
            onError: async (error) => {
                if (!TRAINER_HAS_MEMBERS_MESSAGES.some(message => isRejectedWith(error, message))) return;
                const isShow = await showConfirm({title: '담당 회원이 남아 있습니다', description: '배정된 회원과 수업 일정을 확인한 뒤 담당자를 변경해 주세요.', confirmLabel: '담당 회원 보기'});
                if (isShow) openUserList(centerTrainer);
            },
        });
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

    const openDetail = centerTrainer => {
        setDetailTrainer(centerTrainer);
        setIsDetailOpen(true);
    };

    // 상세 패널만 열려 있을 때 Esc 로 닫는다
    const isOnlyDetailOpen = isDetailOpen && !isUserListOpen && !isEditModalOpen && !isSatisfactionOpen;
    useEffect(() => {
        if (!isOnlyDetailOpen) return;
        const closeOnEscape = event => {
            if (event.key === 'Escape') setIsDetailOpen(false);
        };
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [isOnlyDetailOpen]);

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

    // 대화 패널은 열 수 없으면 스스로 닫아서 닫기 함수가 그릴 때마다 바뀌지 않게 둔다
    const closeMessagePanel = useCallback(() => setIsMessagePanelOpen(false), []);
    const closeTrainerMessage = useCallback(() => setIsTrainerMessageOpen(false), []);

    // 회원 리스트 패널만 열려 있을 때 Esc 로 닫는다 (위에 다른 패널이 있으면 그 패널이 먼저다)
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
        // 인원을 받기 전에는 숫자 자리에 스켈레톤을 두고, 받지 못하면 탭 이름만 둔다
        label: summaryQuery.isLoading ? <>{tab.label}<CountSkeleton/></> : (summaryQuery.data === undefined ? tab.label : `${tab.label} ${tab.getCount(summaryQuery.data)}`),
    }));

    const messageTrainerName = messageTrainer === null ? '' : messageTrainer.trainer.name;

    return (
        <>
            {/* 카드. 다크 시안은 그림자가 없다 */}
            <section aria-label="트레이너 목록" className={`${cardClassName} ${className}`}>
                {/* 도구 줄. Figma 는 카드 위 테두리에 0.25px 걸쳐 그렸다. 다크 시안은 아래 선이 border/control 이다 */}
                <div className="-mt-[0.245px] flex h-[68px] items-start justify-between gap-[12px] border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pr-[19.67px] pl-[19.81px] dark:border-[var(--prot-dark-border-control)]">
                    {/* 상태 탭. 고른 탭만 흰 칸으로 감싼다. Figma 수정본은 고르지 않은 탭 글자 사이가 탭마다 달라 첫 두 탭 글자 사이(45.33px)로 맞췄고, 탭 묶음 폭(317px)에 맞게 오른쪽을 비운다 */}
                    <OwnerStatusTabs
                        label="트레이너 상태"
                        tabs={tabs}
                        selectedKey={selectedStatus}
                        onSelect={selectStatus}
                        className="mt-[15.918px] h-[35px] items-start gap-[29.33px] pt-[4.08px] pr-[9px] pl-[3.67px]"
                        tabClassName="gap-[4px] px-[8px]"
                    />

                    {/* Figma 수정본은 검색칸 오른쪽 8px 에 트레이너 초대 버튼이 생겼다. Figma 연결은 없지만 이름이 같은 트레이너 초대 모달(997:19862)을 띄운다 */}
                    <div className="flex min-w-0 items-start gap-[8px]">
                        <button type="button" aria-haspopup="dialog" aria-expanded={isSatisfactionOpen} onClick={() => {
                            setInboxTrainer(null);
                            setIsSatisfactionOpen(true);
                        }} className={inviteButtonClassName}>수업 만족도</button>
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
                        {/* Figma 트레이너 머리 글자만 다른 머리 글자보다 0.085px 위(14.16px)에 있다 */}
                        <span role="columnheader" className={`mt-[14.16px] pr-[12px] ${tableHeaderLabelClassName}`}>트레이너</span>
                        <span role="columnheader" className={`mt-[14.16px] pr-[12px] ${tableHeaderLabelClassName}`}>연락처</span>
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
                            {/* 입사일, 담당 회원, 1회 PT 매출 칸의 두 줄 */}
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
                            {/* 아바타는 이름 첫 글자다. 이름과 이메일은 API 값이라 한 줄로 두고 길면 말줄임한다. Figma 수정본은 이름 한 줄(행 가운데 높이)과 이메일 칸이다 */}
                            <span role="cell" className="flex min-w-0 items-start gap-[10px] pr-[12px]">
                                <span aria-hidden="true" className="mt-[14.33px] flex size-[34px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-17,17px)] bg-[var(--prot-color-text-secondary)] font-extrabold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                                    <span className={bodySmallClassName}>{getNameInitial(centerTrainer.trainer.name)}</span>
                                </span>
                                <button type="button" aria-haspopup="dialog" aria-label={`${centerTrainer.trainer.name} 상세`} onClick={() => openDetail(centerTrainer)} className="flex min-w-0 cursor-pointer pt-[21.33px]">
                                    <span className={`font-semibold ${tableMainTextClassName}`}>{centerTrainer.trainer.name}</span>
                                </button>
                            </span>
                            {/* 트레이너는 이메일을 받지 않아 이메일 칸에 하이픈을 붙인 휴대폰을 둔다 (정해야할것 11-R) */}
                            <span role="cell" className="flex min-w-0 pt-[22.33px] pr-[12px]">
                                <span className={tableSubTextClassName}>{formatNullableContact(centerTrainer.trainer.contact)}</span>
                            </span>
                            <span role="cell" className={`pt-[13.085px] ${cellClassName}`}>
                                <span className={`font-semibold ${tableMainTextClassName}`}>{centerTrainer.tenure_years}년차</span>
                                <span className={tableSubTextClassName}>{formatDate(centerTrainer.joined_on, '.').slice(2)} 입사</span>
                            </span>
                            {/* Figma 담당 회원 수 글자만 아래 글자보다 1.31px 오른쪽에 있다 */}
                            <span role="cell" className={`pt-[13.745px] ${cellClassName}`}>
                                <span className={`pl-[1.31px] font-bold ${tableMainTextClassName}`}>{formatNumber(centerTrainer.user_count)}명</span>
                                <span className={tableSubTextClassName}>{formatUserChange(centerTrainer.user_change_count)}</span>
                            </span>
                            <span role="cell" className={`pt-[13.085px] ${cellClassName}`}>
                                <span className={`font-semibold ${tableMainTextClassName}`}>{formatNumber(centerTrainer.single_pt_amount)}</span>
                                <span className={tableSubTextClassName}>{formatNumber(centerTrainer.single_pt_count)}건</span>
                            </span>
                            {/* 뱃지는 칸 왼쪽에서 27.92px 자리를 가운데로 둔다 (상태 머리 글자는 칸 왼쪽에 붙어 있다) */}
                            {/* 앱을 탈퇴한 트레이너는 소속 상태 뱃지 오른쪽에 '앱 탈퇴' 를 둔다. 소속 상태 뱃지 자리가 같아 '앱 탈퇴' 도 행마다 같은 자리에 온다 */}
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

            {/* 상세 패널의 버튼이 아래 모달과 패널을 그 위에 띄워서 먼저 그린다. 정보를 고치면 표의 새 값을 쓴다 */}
            <TrainerDetailPanel
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                centerTrainer={centerTrainers?.find(row => row.id === detailTrainer?.id) ?? detailTrainer}
                onOpenUsers={openUserList}
                onOpenOpinions={() => {
                    setInboxTrainer({id: detailTrainer.id, name: detailTrainer.trainer.name});
                    setIsSatisfactionOpen(true);
                }}
                onEdit={openEditModal}
            />
            <TrainerFormModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} centerTrainer={editingTrainer}
                // 저장 뒤 고른 상태 탭에서 빠진 행은 상세 패널이 여기 값을 쓴다
                onSaved={saved => setDetailTrainer(current => current?.id === saved.id ? saved : current)}/>
            <TrainerSatisfactionModal isOpen={isSatisfactionOpen} inboxTrainer={inboxTrainer} onClose={() => setIsSatisfactionOpen(false)}/>
            <TrainerInviteDialog isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)}/>
            <TrainerUserListPanel isOpen={isUserListOpen} onClose={() => setIsUserListOpen(false)} centerTrainer={journalTrainer} onSelectUser={openUserDetail}/>
            <TrainerUserDetailPanel isOpen={isUserDetailOpen} onClose={() => {
                setIsUserDetailOpen(false);
                setIsJournalOpen(false);
            }} centerTrainer={journalTrainer} trainerUser={selectedTrainerUser} onOpenMessage={openUserMessage} onOpenJournal={openJournal} onOpenRoutines={openRoutines}/>
            {/* 회원별 정보 패널 위에 띄운다. 딤은 아래 패널이 깔아서 투명으로 둔다 (회원별 정보 패널과 같다) */}
            <LessonJournalPanel isOpen={isJournalOpen} onClose={() => setIsJournalOpen(false)} lessonId={journalLessonId}/>
            {/* 작성된 루틴 확인으로 회원별 정보 패널 위에 띄운다 (수업일지 패널과 같다) */}
            <TrainerUserRoutinePanel isOpen={isRoutinesOpen} onClose={() => setIsRoutinesOpen(false)} centerTrainer={journalTrainer} trainerUser={selectedTrainerUser}/>
            <UserMessagePanel isOpen={isMessagePanelOpen} onClose={closeMessagePanel} centerUser={messageUser}/>
            {/* 트레이너와의 대화. Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면") */}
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
