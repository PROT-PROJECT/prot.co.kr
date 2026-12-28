'use client';

import {Suspense} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import AdminIndex from "@/components/admin/AdminIndex";
import {formatAdminName} from "@/components/admin/adminRoles";
import {adminCancelButtonClassName, adminSaveButtonClassName} from "@/components/admin/adminClassNames";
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
    const mutation = useMutation({
        mutationFn: isApproved => axiosInstance.patch(`/api/admin/access-requests/${request.id}`, {is_approved: isApproved}),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ['/api/admin/access-requests']}),
    });

    if (request.status !== 'PENDING' || request.admin.id === me.id) {
        return <span className={`block ${tableMainTextClassName}`}>{statusLabels[request.status]}</span>;
    }

    return (
        <span className="flex gap-[6px]">
            <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate(true)} className={adminSaveButtonClassName}>승인</button>
            <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate(false)} className={adminCancelButtonClassName}>거절</button>
        </span>
    );
}

const columns = [
    {key: 'created_at', label: '신청 시각', width: '140fr', render: request => <span className={`block ${tableMainTextClassName}`}>{formatDateTime(request.created_at, '.')}</span>},
    {key: 'admin', label: '신청자', width: '110fr', render: request => <span className={`block truncate ${tableMainTextClassName}`}>{formatAdminName(request.admin)}</span>},
    {key: 'target', label: '대상', width: '100fr', render: request => <span className={`block ${tableMainTextClassName}`}>{FormatAdminAccessTarget[request.target_type]} {request.target_id}번</span>},
    {key: 'reason', label: '사유', width: '280fr', render: request => <span title={request.reason} className={`line-clamp-2 whitespace-pre-line ${tableMainTextClassName}`}>{request.reason}</span>},
    {key: 'status', label: '처리', width: '170px', render: request => <Decision request={request}/>},
];

export default function Page() {
    return (
        <Suspense>
            <AdminIndex url="/api/admin/access-requests" name="원문 승인 요청" unit="건" columns={columns} emptyText="원문 승인 요청이 없어요."/>
        </Suspense>
    );
}
