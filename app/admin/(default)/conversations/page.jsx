'use client';

import {Suspense} from "react";
import Img from "@/components/Img";
import AdminIndex, {getAdminCenterColumn} from "@/components/admin/AdminIndex";
import AdminCaseAccess, {adminAssigneeColumn} from "@/components/admin/AdminCaseAccess";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {badgeTones, primaryTextClassName, tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {ConversationReportStatus, FormatConversationReportStatus} from "@/enums/statuses";
import {ConversationType, FormatConversationReportReason, FormatConversationType, MessageType} from "@/enums/types";
import {EMPTY_CELL_LABEL, NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatDate, formatDateTime, formatMessagePreview, formatNullableContact, formatNumber, toSelectOptions} from "@/lib/util/utils";
import {adminAssigneeFilter, adminCenterFilter} from "@/components/admin/adminFilters";

const senderTitles = {user: '회원', trainer: '트레이너', owner: '대표'};

const reportStatusOptions = Object.values(ConversationReportStatus).map(status => ({value: status, label: `신고 ${FormatConversationReportStatus[status]}`}));

const isReportPending = conversation => conversation.reports.some(report => report.handled_at === null);

const getClosedHint = conversation => (conversation.reports.length === 0 ? '회원, 트레이너가 신고한 대화만 담당자를 배정해요.' : '신고를 처리 완료한 대화는 원문을 열람할 수 없어요.');

const getUserContact = conversation => (conversation.center_user.user ?? conversation.center_user).contact;

const renderParticipant = participant => (participant === null
    ? <span className={`block ${tableMainTextClassName} ${tertiaryTextClassName}`}>해당 없음</span>
    : <span className={`block ${tableMainTextClassName}`}>{participant.name}</span>);

const columns = [
    {key: 'type', label: '종류', width: '130fr', render: conversation => <span className={`block ${tableMainTextClassName}`}>{FormatConversationType[conversation.type]}</span>},
    getAdminCenterColumn('130fr'),
    {key: 'center_user', label: '회원', width: '110fr', render: conversation => renderParticipant(conversation.center_user)},
    {key: 'trainer', label: '트레이너', width: '110fr', render: conversation => renderParticipant(conversation.trainer)},
    adminAssigneeColumn,
    {
        key: 'report_count', label: '신고', width: '104px',
        render: conversation => {
            if (conversation.report_count === 0) return <span className={`block ${tableMainTextClassName} ${tertiaryTextClassName}`}>{EMPTY_CELL_LABEL}</span>;
            if (conversation.pending_report_count > 0) return <OwnerDotBadge label={`신고 ${conversation.pending_report_count}건`} tone={badgeTones.warning} className={adminDotBadgeClassName}/>;
            return <OwnerDotBadge label={FormatConversationReportStatus[ConversationReportStatus.HANDLED]} tone={badgeTones.success} className={adminDotBadgeClassName}/>;
        },
    },
    {key: 'created_at', label: '시작일', width: '110fr', render: conversation => <span className={`block ${tableMainTextClassName}`}>{formatDate(conversation.created_at, '.')}</span>},
];

function MessageContent({message}) {
    if (message.type === MessageType.PHOTO && message.photo_img !== null) {
        return (
            <a href={message.photo_img.url} target="_blank" rel="noreferrer" className="block size-[120px] overflow-hidden rounded-[10px]">
                <Img className="size-full object-cover" src={message.photo_img.url} alt="보낸 사진"/>
            </a>
        );
    }
    if (message.type === MessageType.FILE && message.attachment_file !== null) {
        return <a href={message.attachment_file.url} target="_blank" rel="noreferrer" className="break-all underline">{message.attachment_file.name}</a>;
    }
    return <p className="break-words whitespace-pre-line">{formatMessagePreview(message)}</p>;
}

function ConversationMessages({messages}) {
    if (messages.length === 0) return '주고받은 메시지가 없어요.';

    return (
        <ol className="flex w-full min-w-0 flex-col gap-[14px] font-normal">
            {messages.map(message => (
                <li key={message.id} className="min-w-0">
                    <p className="flex min-w-0 items-baseline gap-[6px]">
                        <span className={`min-w-0 truncate font-bold ${primaryTextClassName}`}>{message.sender.name} {senderTitles[message.sender_type]}</span>
                        <span className={`flex-none text-[12px] ${tertiaryTextClassName}`}>{formatDateTime(message.created_at, '.')}</span>
                    </p>
                    <div className="mt-[4px] min-w-0">
                        <MessageContent message={message}/>
                    </div>
                </li>
            ))}
        </ol>
    );
}

function ConversationReports({reports}) {
    if (reports.length === 0) return '신고가 없어요.';

    return (
        <ul className="flex w-full min-w-0 flex-col gap-[14px] font-normal">
            {reports.map(report => (
                <li key={report.id} className="min-w-0">
                    <p className="flex min-w-0 items-baseline gap-[6px]">
                        <span className={`min-w-0 truncate font-bold ${primaryTextClassName}`}>{report.reporter_name} {senderTitles[report.reporter_type]}</span>
                        <span className={`flex-none text-[12px] ${tertiaryTextClassName}`}>{formatDateTime(report.created_at, '.')}</span>
                    </p>
                    <p className="mt-[4px] break-words">{report.is_urgent && <strong className="mr-[6px] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]">긴급</strong>}{FormatConversationReportReason[report.reason]}</p>
                    {report.handled_at === null && report.first_check_due_at && <p className={`text-[12px] ${tertiaryTextClassName}`}>최초 확인 기한 {formatDateTime(report.first_check_due_at, '.')}</p>}
                    <p className={`text-[12px] ${tertiaryTextClassName}`}>{report.handled_at === null ? FormatConversationReportStatus[ConversationReportStatus.PENDING] : `${FormatConversationReportStatus[ConversationReportStatus.HANDLED]} ${formatDateTime(report.handled_at, '.')}`}</p>
                </li>
            ))}
        </ul>
    );
}

const panel = {
    title: '대화 내용',
    getSubtitle: conversation => `${conversation.center.name}, ${FormatConversationType[conversation.type]}`,
    isReadonly: () => true,
    action: {
        label: '신고 처리 완료',
        isHidden: conversation => conversation.can_view_original !== 1,
        getUrl: conversation => `/api/admin/conversations/${conversation.id}/reports/handle`,
        getPayload: conversation => ({last_report_id: conversation.reports[0].id}),
        getConfirm: () => ({title: '이 대화의 신고를 처리 완료로 바꿀까요?', description: '대화를 확인하고 필요한 조치를 마친 뒤 눌러주세요. 처리하면 원문을 다시 열람할 수 없어요. 이용 정지와 탈퇴 처리는 회원, 트레이너 메뉴에서 할 수 있어요.'}),
    },
    fields: [
        {
            type: 'info', rows: [
                {label: '종류', getValue: conversation => FormatConversationType[conversation.type]},
                {label: '센터', getValue: conversation => conversation.center.name},
                {label: '회원', getValue: conversation => `${conversation.center_user.name} (${formatNullableContact(getUserContact(conversation))})`, isHidden: conversation => conversation.center_user === null},
                {label: '트레이너', getValue: conversation => `${conversation.trainer.name} (${formatNullableContact(conversation.trainer.contact)})`, isHidden: conversation => conversation.trainer === null},
                {label: '시작일', getValue: conversation => formatDateTime(conversation.created_at, '.')},
                {label: '메시지', getValue: conversation => `${formatNumber(conversation.message_count)}개`},
            ],
        },
        {type: 'readonly', label: '신고', getValue: conversation => <ConversationReports reports={conversation.reports}/>},
        {
            type: 'custom', key: 'case',
            render: (conversation, onItemChange) => (
                <AdminCaseAccess url="/api/admin/conversations" item={conversation} onItemChange={onItemChange} isOpenCase={isReportPending(conversation)} closedHint={getClosedHint(conversation)}/>
            ),
        },
        {type: 'readonly', label: '메시지', getValue: conversation => <ConversationMessages messages={conversation.messages}/>, isHidden: conversation => conversation.messages === undefined},
    ],
};

function ConversationIndex() {
    return (
        <AdminIndex
            url="/api/admin/conversations"
            name="대화"
            unit="건"
            columns={columns}
            initialForm={{type: '', center_id: '', report_status: '', assignee: ''}}
            tabs={{key: 'type', label: '대화 종류', items: [{value: '', label: '전체'}, ...toSelectOptions(Object.values(ConversationType), FormatConversationType)]}}
            filters={[adminCenterFilter, {key: 'report_status', label: '신고', allLabel: '신고 전체', options: reportStatusOptions}, adminAssigneeFilter]}
            sorts={[
                {value: '', label: '시작일 ↓'},
                {value: 'created_at:asc', label: '시작일 ↑'},
            ]}
            searchLabel="정확한 회원 이름, 트레이너 이름 검색"
            searchMaxLength={NAME_SEARCH_WORD_MAX_LENGTH}
            panel={panel}
            emptyText="해당하는 대화가 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <ConversationIndex/>
        </Suspense>
    );
}
