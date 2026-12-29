'use client';

import {Suspense, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import AdminIndex from "@/components/admin/AdminIndex";
import {formatAdminName} from "@/components/admin/adminRoles";
import {adminCancelButtonClassName, adminInputClassName, adminSaveButtonClassName} from "@/components/admin/adminClassNames";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import useAdminMe from "@/hooks/useAdminMe";
import {AdminAccessTarget, FormatAdminAccessTarget} from "@/enums/types";
import axiosInstance from "@/lib/util/axiosInstance";
import {formatDateTime} from "@/lib/util/utils";

const statusLabels = {PENDING: '승인 대기', APPROVED: '승인', REJECTED: '거절'};

// 본인이 신청한 건은 승인할 수 없다 (서버도 막는다)
function Decision({request}) {
    const queryClient = useQueryClient();
    const {data: me} = useAdminMe();
    // 승인, 거절 모두 이유를 남긴다 (I03 3)
    const [decisionReason, setDecisionReason] = useState('');
    const mutation = useMutation({
        mutationFn: isApproved => axiosInstance.patch(`/api/admin/access-requests/${request.id}`, {is_approved: isApproved, decision_reason: decisionReason.trim()}),
        onSettled: () => queryClient.invalidateQueries({queryKey: ['/api/admin/access-requests']}),
    });

    if (request.status !== 'PENDING' || request.admin.id === me.id) {
        return <span className={`block ${tableMainTextClassName}`}>{statusLabels[request.status]}</span>;
    }

    return (
        <span className="flex flex-col gap-[6px]">
            <input aria-label="처리 이유" value={decisionReason} maxLength={200} onChange={event => setDecisionReason(event.target.value)} placeholder="처리 이유" className={adminInputClassName}/>
            <span className="flex gap-[6px]">
                <button type="button" disabled={decisionReason.trim() === '' || mutation.isPending} onClick={() => mutation.mutate(true)} className={adminSaveButtonClassName}>승인</button>
                <button type="button" disabled={decisionReason.trim() === '' || mutation.isPending} onClick={() => mutation.mutate(false)} className={adminCancelButtonClassName}>거절</button>
            </span>
        </span>
    );
}

const columns = [
    {key: 'created_at', label: '신청 시각', width: '140fr', render: request => <span className={`block ${tableMainTextClassName}`}>{formatDateTime(request.created_at, '.')}</span>},
    {key: 'admin', label: '신청자', width: '110fr', render: request => <span className={`block truncate ${tableMainTextClassName}`}>{formatAdminName(request.admin)}</span>},
    {key: 'target', label: '대상', width: '100fr', render: request => <span className={`block ${tableMainTextClassName}`}>{FormatAdminAccessTarget[request.target_type]} {request.target_id}번</span>},
    {key: 'reason', label: '사유, 범위, 종료', width: '280fr', render: request => <span className={`block whitespace-pre-line ${tableMainTextClassName}`}>{`${request.reason}\n${request.scope}\n~ ${formatDateTime(request.requested_until, '.')}`}</span>},
    {key: 'status', label: '처리', width: '220px', render: request => <Decision request={request}/>},
];

export default function Page() {
    return (
        <Suspense>
            <AdminIndex url="/api/admin/access-requests" name="원문 승인 요청" unit="건" columns={columns} emptyText="원문 승인 요청이 없어요."/>
        </Suspense>
    );
}
