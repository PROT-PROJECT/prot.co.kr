'use client';

import {Suspense} from "react";
import Link from "next/link";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {bodySmallClassName} from "@/components/admin/AdminCaseParts";
import {secondaryTextClassName, tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {AdminRole, FormatAdminRole} from "@/enums/types";
import useAdminMe from "@/hooks/useAdminMe";
import {ADMIN_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatDate, formatDateTime, toSelectOptions} from "@/lib/util/utils";

const roleOptions = toSelectOptions(Object.values(AdminRole), FormatAdminRole);

const passwordRuleText = '영문 대소문자, 숫자, 특수문자 중 3가지를 섞어 8~16자로 입력해주세요.';

const destroyDescription = '삭제한 계정으로는 로그인할 수 없어요. 이 관리자가 담당하던 답변 전 문의와 처리 전 신고된 대화는 담당자가 해제되어 다시 배정해야 해요.';

const getColumns = myId => [
    {key: 'name', label: '관리자', width: '280fr', render: admin => <AdminCellText main={admin.id === myId ? `${admin.name} (나)` : admin.name} sub={admin.email}/>},
    {key: 'role', label: '역할', width: '140fr', render: admin => <span className={`block ${tableMainTextClassName}`}>{FormatAdminRole[admin.role]}</span>},
    {key: 'created_at', label: '등록일', width: '120fr', render: admin => <span className={`block ${tableMainTextClassName}`}>{formatDate(admin.created_at, '.')}</span>},
];

const getPanel = myId => ({
    title: '관리자 정보',
    createTitle: '관리자 추가',
    getSubtitle: admin => admin.email,
    fields: [
        {type: 'text', key: 'name', label: '이름', required: true, maxLength: 50},
        {type: 'text', key: 'email', label: '이메일', required: true, maxLength: 254, isCreateOnly: true, hint: '로그인에 사용하는 이메일이라 등록한 뒤에는 변경할 수 없어요.'},
        {type: 'readonly', label: '이메일', getValue: admin => admin.email, hint: '로그인에 사용하는 이메일이라 변경할 수 없어요.'},
        {
            type: 'select', key: 'role', label: '역할', required: true, options: roleOptions,
            hint: '일반 관리자는 결제, 이용요금 결제, 관리자 메뉴를 제외한 메뉴를 사용하고, 정산 담당자는 결제와 이용요금 결제 메뉴만 사용해요. 문의와 신고된 대화의 담당자는 최고 관리자와 일반 관리자만 맡을 수 있어요.',
            isHidden: admin => admin.id === myId,
        },
        {type: 'readonly', label: '역할', getValue: admin => FormatAdminRole[admin.role], hint: '내 계정의 역할은 변경할 수 없어요.', isHidden: admin => admin.id !== myId},
        {type: 'password', key: 'password', label: '비밀번호', required: true, maxLength: 16, isCreateOnly: true, hint: passwordRuleText},
        {type: 'password', key: 'password', label: '새 비밀번호', maxLength: 16, isEditOnly: true, hint: `변경할 때만 입력해주세요. ${passwordRuleText}`},
        {
            type: 'info', rows: [
                {label: '등록일', getValue: admin => formatDateTime(admin.created_at, '.')},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        isHidden: admin => admin.id === myId,
        getConfirm: admin => ({title: `${admin.name} 계정을 삭제할까요?`, description: destroyDescription}),
    },
});

function AdminAccountIndex() {
    const {data: me} = useAdminMe();

    return (
        <AdminIndex
            url="/api/admin/admins"
            name="관리자"
            unit="명"
            columns={getColumns(me.id)}
            initialForm={{role: ''}}
            tabs={{key: 'role', label: '역할', items: [{value: '', label: '전체'}, ...roleOptions]}}
            sorts={[
                {value: '', label: '등록일 ↓'},
                {value: 'created_at:asc', label: '등록일 ↑'},
                {value: 'name:asc', label: '이름 ↑'},
                {value: 'name:desc', label: '이름 ↓'},
            ]}
            searchLabel="이름, 이메일 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `관리자 ${count}명을 삭제할까요?`, description: `내 계정은 삭제할 수 없어요. ${destroyDescription}`}),
            }}
            createLabel="관리자 추가"
            panel={getPanel(me.id)}
            emptyText="해당하는 관리자가 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            {/* 약관 관리는 시안 메뉴가 '계정 관리'라 여기서 들어간다 */}
            <Link href="/admin/terms" className={`mb-[12px] inline-block font-bold underline ${bodySmallClassName} ${secondaryTextClassName}`}>약관 관리</Link>
            <AdminAccountIndex/>
        </Suspense>
    );
}
