'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import {fetchAllAdminPages} from "@/components/admin/AdminIndex";
import OwnerSelect, {selectChevronClassName, selectGroupClassName} from "@/components/owner/OwnerSelect";
import {tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {
    adminCancelButtonClassName,
    adminFieldHintClassName,
    adminFieldLabelClassName,
    adminInputClassName,
    adminReadonlyClassName,
    adminSaveButtonClassName,
    adminTextareaClassName,
} from "@/components/admin/adminClassNames";
import {canTakeCase, formatAdminName} from "@/components/admin/adminRoles";
import useAdminMe from "@/hooks/useAdminMe";
import axiosInstance from "@/lib/util/axiosInstance";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {AdminAccessTarget, AdminRole, FormatAdminRole} from "@/enums/types";

const reasonMaxLength = 200;

const approvalRequiredMessage = '원문 열람 승인이 필요합니다.';

const assigneeOptionsQueryKey = ['/api/admin/admins', 'assignees'];

export const adminAssigneeColumn = {
    key: 'assigned_admin',
    label: '담당자',
    width: '120fr',
    render: item => (item.assigned_admin === null
        ? <span className={`block ${tableMainTextClassName} ${tertiaryTextClassName}`}>{EMPTY_CELL_LABEL}</span>
        : <span className={`block truncate ${tableMainTextClassName}`}>{formatAdminName(item.assigned_admin)}</span>),
};

// 이 칸들은 바깥 <form> 안에 있어 Enter 가 '저장'을 누른다
const blockEnterSubmit = event => {
    if (event.key === 'Enter') event.preventDefault();
};

export default function AdminCaseAccess({url, item, onItemChange, isOpenCase, closedHint}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {data: me} = useAdminMe();
    const isSuper = me.role === AdminRole.SUPER;
    const canAssign = isSuper && isOpenCase;
    const canViewOriginal = item.can_view_original === 1;

    const [assigneeId, setAssigneeId] = useState(item.assigned_admin === null ? '' : String(item.assigned_admin.id));
    const [reason, setReason] = useState('');
    const [isOriginalOpened, setIsOriginalOpened] = useState(false);

    const assigneesQuery = useQuery({
        queryKey: assigneeOptionsQueryKey,
        queryFn: async () => {
            const admins = await fetchAllAdminPages('/api/admin/admins');
            return admins.filter(admin => canTakeCase(admin.role)).map(admin => ({value: String(admin.id), label: `${admin.name} (${FormatAdminRole[admin.role]})`}));
        },
        enabled: canAssign,
    });
    const assigneeOptions = assigneesQuery.isSuccess ? assigneesQuery.data : [];
    const selectedAssignee = assigneeOptions.find(option => option.value === assigneeId);

    const assignMutation = useMutation({
        mutationFn: adminId => axiosInstance.patch(`${url}/${item.id}/assignee`, {admin_id: adminId}),
        onSuccess: response => {
            onItemChange(response.data.data);
            setIsOriginalOpened(false);
            return queryClient.invalidateQueries({queryKey: [url]});
        },
    });

    // 다른 관리자의 승인이 있어야 열리는 원문(신고 대화, 문의의 연락처와 첨부). 승인 전이라고 서버가 알려 줄 때만 요청 버튼을 보인다
    const [needsApproval, setNeedsApproval] = useState(false);
    const [isRequested, setIsRequested] = useState(false);
    // 본사 취급기준 I03 3: 필요한 항목과 범위, 열람 종료 시각을 적어 신청한다
    const [scope, setScope] = useState('');
    const [until, setUntil] = useState('');
    const requestMutation = useMutation({
        mutationFn: () => axiosInstance.post('/api/admin/access-requests', {
            target_type: url.endsWith('/inquiries') ? AdminAccessTarget.INQUIRY : AdminAccessTarget.CONVERSATION,
            target_id: item.id,
            reason: reason.trim(),
            scope: scope.trim(),
            requested_until: until.replace('T', ' ') + ':00',
        }),
        onSuccess: () => {
            setIsRequested(true);
            setReason('');
        },
    });

    const originalMutation = useMutation({
        mutationFn: () => axiosInstance.post(`${url}/${item.id}/original`, {reason: reason.trim()}),
        onMutate: () => setIsRequested(false),
        onError: error => setNeedsApproval(error.response?.data?.message === approvalRequiredMessage),
        onSuccess: response => {
            onItemChange(response.data.data);
            const isMasked = response.data.data.is_full_access === false;
            setNeedsApproval(isMasked);
            setIsOriginalOpened(!isMasked);
            if (!isMasked) setReason('');
            return queryClient.invalidateQueries({queryKey: ['/api/admin/access-logs']});
        },
    });

    const isAssignedToOther = item.assigned_admin !== null && item.assigned_admin.id !== me.id;
    const isAssignable = assigneeId !== '' && (item.assigned_admin === null || assigneeId !== String(item.assigned_admin.id));

    let hint = closedHint;
    if (isOpenCase && canViewOriginal) hint = null;
    else if (isOpenCase && isAssignedToOther) hint = '배정된 담당자만 원문을 열람할 수 있어요.';
    else if (isOpenCase && isSuper) hint = '담당자를 배정하면 그 담당자가 원문을 열람할 수 있어요.';
    else if (isOpenCase) hint = '최고 관리자가 담당자를 배정하면 그 담당자가 원문을 열람할 수 있어요.';

    return (
        <div className="min-w-0">
            {canAssign ? <label htmlFor={`${fieldId}-assignee`} className={adminFieldLabelClassName}>담당자</label> : <span className={adminFieldLabelClassName}>담당자</span>}
            {canAssign ? (
                <div className="mt-[6px] flex min-w-0 items-center gap-[8px]">
                    <span className={`relative flex min-w-0 flex-1 ${selectGroupClassName}`}>
                        <OwnerSelect id={`${fieldId}-assignee`} label="담당자" value={assigneeId} options={assigneeOptions} emptyOptionLabel={null} onChange={setAssigneeId} className={`flex items-center pr-[36px] text-left ${adminInputClassName}`}>
                            <span className={`min-w-0 truncate ${selectedAssignee === undefined ? 'font-normal text-[color:var(--prot-color-supporting-757575)] dark:text-[color:var(--prot-dark-text-secondary)]' : ''}`}>
                                {selectedAssignee === undefined ? '담당자 선택' : selectedAssignee.label}
                            </span>
                        </OwnerSelect>
                        <ThemeImg className={`pointer-events-none absolute top-[15px] right-[14px] size-[14px] ${selectChevronClassName}`} src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
                    </span>
                    <button type="button" onClick={() => assignMutation.mutate(Number(assigneeId))} disabled={!isAssignable || assignMutation.isPending} className={`${adminCancelButtonClassName} disabled:opacity-40`}>배정</button>
                </div>
            ) : (
                <div className={`mt-[6px] ${adminReadonlyClassName}`}>
                    <span className="min-w-0 truncate">{item.assigned_admin === null ? '배정 전' : formatAdminName(item.assigned_admin)}</span>
                </div>
            )}
            {hint && <p className={`mt-[6px] ${adminFieldHintClassName}`}>{hint}</p>}

            {canViewOriginal && !isOriginalOpened && (
                <div className="mt-[14px]">
                    <div className="flex items-baseline justify-between gap-[12px]">
                        <label htmlFor={`${fieldId}-reason`} className={adminFieldLabelClassName}>원문 열람 사유</label>
                        <span className={`flex-none ${adminFieldHintClassName}`}>{reason.length} / {reasonMaxLength}</span>
                    </div>
                    <textarea
                        id={`${fieldId}-reason`}
                        value={reason}
                        maxLength={reasonMaxLength}
                        onChange={event => setReason(event.target.value)}
                        placeholder="열람이 필요한 이유를 입력해주세요"
                        className={`mt-[6px] ${adminTextareaClassName}`}
                    />
                    <div className="mt-[8px] flex items-start justify-between gap-[12px]">
                        <p className={`min-w-0 ${adminFieldHintClassName}`}>원문을 열람하면 담당자, 열람 시각, 사유가 기록돼요.</p>
                        <button type="button" onClick={() => originalMutation.mutate()} disabled={reason.trim() === '' || originalMutation.isPending} className={adminSaveButtonClassName}>원문 열람</button>
                    </div>
                    {needsApproval && !isRequested && (
                        <div className="mt-[8px] flex flex-col gap-[8px]">
                            <p className={adminFieldHintClassName}>가려진 내용은 다른 관리자가 승인해야 볼 수 있어요. 위에 사유를 적고, 필요한 범위와 종료 시각을 정해 요청해주세요.</p>
                            <input onKeyDown={blockEnterSubmit} aria-label="필요한 항목과 범위" value={scope} maxLength={reasonMaxLength} onChange={event => setScope(event.target.value)} placeholder="필요한 항목과 범위 (예: 신고 전후 대화, 첨부 1건)" className={adminInputClassName}/>
                            <input onKeyDown={blockEnterSubmit} aria-label="열람 종료 시각" type="datetime-local" value={until} onChange={event => setUntil(event.target.value)} className={adminInputClassName}/>
                            <button type="button" onClick={() => requestMutation.mutate()} disabled={reason.trim() === '' || scope.trim() === '' || until === '' || requestMutation.isPending} className={`self-end ${adminCancelButtonClassName}`}>승인 요청</button>
                        </div>
                    )}
                    {isRequested && <p className={`mt-[8px] ${adminFieldHintClassName}`}>승인을 요청했어요. 승인되면 다시 열람해주세요.</p>}
                </div>
            )}
            {isOriginalOpened && (
                <p className={`mt-[10px] ${adminFieldHintClassName}`}>원문을 열람했어요. 패널을 닫으면 다시 가려지고, 다시 열람하면 기록이 새로 남아요.</p>
            )}
        </div>
    );
}
