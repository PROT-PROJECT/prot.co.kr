'use client';

import {Suspense} from "react";
import AdminIndex from "@/components/admin/AdminIndex";
import {formatAdminName} from "@/components/admin/adminRoles";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {AdminAccessTarget, FormatAdminAccessPurpose, FormatAdminAccessTarget} from "@/enums/types";
import {formatDateTime, toSelectOptions} from "@/lib/util/utils";

const targetOptions = toSelectOptions(Object.values(AdminAccessTarget), FormatAdminAccessTarget);

const columns = [
    {key: 'created_at', label: '열람 시각', width: '150fr', render: log => <span className={`block ${tableMainTextClassName}`}>{formatDateTime(log.created_at, '.')}</span>},
    {key: 'admin', label: '담당자', width: '140fr', render: log => <span className={`block truncate ${tableMainTextClassName}`}>{formatAdminName(log.admin)}</span>},
    {key: 'target', label: '대상', width: '110fr', render: log => <span className={`block ${tableMainTextClassName}`}>{FormatAdminAccessTarget[log.target_type]} {log.target_id}번</span>},
    {key: 'purpose', label: '목적', width: '170fr', render: log => <span className={`block truncate ${tableMainTextClassName}`}>{FormatAdminAccessPurpose[log.purpose] ?? '-'}</span>},
    {key: 'reason', label: '사유', width: '300fr', render: log => <span title={log.reason} className={`line-clamp-2 whitespace-pre-line ${tableMainTextClassName}`}>{log.reason}</span>},
];

function AccessLogIndex() {
    return (
        <AdminIndex
            url="/api/admin/access-logs"
            name="원문 열람 기록"
            unit="건"
            columns={columns}
            initialForm={{target_type: '', admin_id: ''}}
            tabs={{key: 'target_type', label: '열람 대상', items: [{value: '', label: '전체'}, ...targetOptions]}}
            filters={[{key: 'admin_id', label: '담당자', allLabel: '담당자 전체', optionsUrl: '/api/admin/admins', getOptionLabel: admin => admin.name}]}
            sorts={[
                {value: '', label: '열람 시각 ↓'},
                {value: 'created_at:asc', label: '열람 시각 ↑'},
            ]}
            emptyText="원문 열람 기록이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <AccessLogIndex/>
        </Suspense>
    );
}
