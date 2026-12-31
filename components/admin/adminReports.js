import {useQuery} from "@tanstack/react-query";
import {caseNumber, formatShortDateTime} from "@/components/admin/AdminCaseParts";
import {fetchAllAdminPages} from "@/components/admin/AdminIndex";
import {AdminAccessTarget, AdminRole, ConversationReportReason} from "@/enums/types";

// 곁들이는 값을 못 받아도 알림창이나 오류 화면으로 넘기지 않는다
export const silentRequestConfig = {skipAlert: true, skipErrorPage: true};

// 대화 원문 열람 신청 목록 (최신 신청이 앞)
export const useConversationAccessRequests = () => useQuery({
    queryKey: ['/api/admin/access-requests', 'conversations'],
    // 이 목록은 한 번에 100건까지만 받는다
    queryFn: () => fetchAllAdminPages('/api/admin/access-requests', {params: {target_type: AdminAccessTarget.CONVERSATION, per_page: 100}, ...silentRequestConfig}),
});

// 표에 쓰는 짧은 신고 사유 (긴 문구는 FormatConversationReportReason)
export const shortReportReasons = {
    [ConversationReportReason.ABUSE]: '욕설·비방',
    [ConversationReportReason.SEXUAL]: '성적인 내용',
    [ConversationReportReason.SPAM]: '광고·도배',
    [ConversationReportReason.FRAUD]: '사기·개인정보',
    [ConversationReportReason.ETC]: '기타',
};

// 처리 전 신고가 있으면 담당자 유무로 '확인 대기', '조사 중' 을 가른다
export const getReportStatus = conversation => {
    const reportCount = conversation.report_count ?? conversation.reports.length;
    const pendingCount = conversation.pending_report_count ?? conversation.reports.filter(report => report.handled_at === null).length;
    if (reportCount === 0) return '-';
    if (pendingCount === 0) return '조치 완료';
    return conversation.assigned_admin === null ? '확인 대기' : '조사 중';
};

// 가장 빠른 처리 전 신고의 최초 확인 기한. 모두 처리했으면 마지막 신고의 것 (신고는 최신이 앞)
export const getFirstCheckDue = reports => reports
    ?.filter(report => report.handled_at === null)
    .map(report => report.first_check_due_at)
    .sort()[0] ?? reports?.[0]?.first_check_due_at ?? null;

// 서버 시각(KST 'Y-m-d H:i:s')까지 남은 시간
const getRemaining = due => {
    const minutes = Math.floor((new Date(`${due.replace(' ', 'T')}+09:00`).getTime() - Date.now()) / 60_000);
    if (minutes < 0) return null;
    const hours = Math.floor(minutes / 60);
    return hours === 0 ? `${minutes}분` : `${hours}시간 ${minutes % 60}분`;
};

// 목록을 못 받았거나, 남의 신청이라 안 보이는 경우는 '미요청' 이라고 하지 않는다
const getOriginalLabel = (requests, conversation, me, isHandled) => {
    if (requests === undefined) return '-';
    // 최신 신청이 앞이다
    const state = requests.find(request => request.target_id === conversation.id)?.state;
    if (state === undefined && me.role !== AdminRole.SUPER && conversation.assigned_admin?.id !== me.id) return '-';
    if (state === 'PENDING') return '승인 대기';
    if (state === 'APPROVED') return '승인';
    if (state === 'REJECTED') return '거절';
    if (state === 'EXPIRED') return isHandled ? '완료' : '만료';
    return '미요청';
};

export const getConversationRow = (conversation, reports, requests, me) => {
    const hasReport = conversation.report_count > 0;
    const isPending = conversation.pending_report_count > 0;
    const isUrgent = isPending ? conversation.is_urgent : !!reports?.some(report => report.is_urgent);
    const due = getFirstCheckDue(reports);
    const pendingReports = reports?.filter(report => report.handled_at === null) ?? [];
    const isAppealed = isPending && pendingReports.some(report => report.appealed_at);
    // 처리 전 신고를 담당자가 모두 열어 봤으면 최초 확인 기한은 지난 일이다
    const isChecked = isPending && pendingReports.length > 0 && pendingReports.every(report => report.first_checked_at);
    // 긴급 줄은 그 긴급 신고의 사유를 보여준다
    const shownReport = (isUrgent && reports?.find(report => report.is_urgent && (!isPending || report.handled_at === null))) || reports?.[0];
    const remaining = due === null ? null : getRemaining(due);

    let remainingLabel = '-';
    if (hasReport && !isPending) remainingLabel = '확인 완료';
    else if (isPending && isUrgent) remainingLabel = '우선 처리';
    else if (isAppealed) remainingLabel = '이의제기';
    else if (isChecked) remainingLabel = '확인 완료';
    else if (due !== null) remainingLabel = remaining ?? '기한 지남';

    let dueLabel = '-';
    if (isPending && isUrgent) dueLabel = '즉시 확인';
    else if (due !== null) dueLabel = formatShortDateTime(due);

    return {
        id: conversation.id,
        // 처리를 마친 신고의 긴급 여부는 상세를 받아야 안다
        kind: hasReport && (isPending || reports !== undefined) ? (isUrgent ? '긴급' : '일반') : '-',
        isUrgent,
        number: caseNumber('CONVERSATION', conversation.id),
        reason: shownReport ? shortReportReasons[shownReport.reason] : '-',
        due: dueLabel,
        remaining: remainingLabel,
        isHurry: isPending && (isUrgent || (!isChecked && due !== null && remaining === null)),
        status: getReportStatus(conversation),
        original: hasReport ? getOriginalLabel(requests, conversation, me, !isPending) : '-',
    };
};
