'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {accountStatusColumn, consentRecordsField, getAccountSorts, getAccountStatusTabs, getSuspensionAction, isSuspended, isWithdrawn} from "@/components/admin/adminAccounts";
import {tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {FormatWithdrawReason} from "@/enums/types";
import {AccountStatus} from "@/enums/statuses";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate, formatDateTime, formatMarketingAgreement, formatNullableContact} from "@/lib/util/utils";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const withdrawDescription = '탈퇴 처리한 회원은 7일 안에 앱에서 다시 로그인하면 계정을 복구할 수 있어요.';

const getWithdrawDescription = user => (isSuspended(user) ? '정지된 회원은 탈퇴 처리해도 계정을 복구하거나 같은 번호로 다시 가입할 수 없어요.' : withdrawDescription);

const getCenterName = user => (user.center ? user.center.name : EMPTY_CELL_LABEL);

const columns = [
    {key: 'name', label: '회원', width: '220fr', render: user => <AdminCellText main={user.name} sub={user.nickname ?? EMPTY_CELL_LABEL}/>},
    {key: 'contact', label: '휴대폰', width: '150fr', render: user => <span className={`block ${tableMainTextClassName}`}>{formatNullableContact(user.contact)}</span>},
    {key: 'center', label: '지금 센터', width: '120fr', render: user => <span className={`block ${tableMainTextClassName}`}>{getCenterName(user)}</span>},
    {key: 'created_at', label: '가입일', width: '110fr', render: user => <span className={`block ${tableMainTextClassName}`}>{formatDate(user.created_at, '.')}</span>},
    {
        key: 'marketing_agreed_at', label: '마케팅 수신', width: '110fr',
        render: user => <span className={`block ${tableMainTextClassName} ${user.marketing_agreed_at ? '' : tertiaryTextClassName}`}>{formatMarketingAgreement(user)}</span>,
    },
    accountStatusColumn,
];

const panel = {
    title: '회원 정보',
    getSubtitle: user => `${user.name} 회원`,
    isReadonly: isWithdrawn,
    fields: [
        {
            type: 'pair', fields: [
                {type: 'readonly', label: '이름', getValue: user => user.name},
                {type: 'text', key: 'nickname', label: '닉네임', maxLength: 20},
            ],
        },
        {type: 'readonly', label: '휴대폰', getValue: user => formatNullableContact(user.contact), hint: '휴대폰은 로그인에 쓰는 값이라 바꿀 수 없어요.'},
        {
            type: 'info', rows: [
                {label: '지금 센터', getValue: getCenterName},
                {label: '가입일', getValue: user => formatDateTime(user.created_at, '.')},
                {label: '마케팅 수신', getValue: user => (user.marketing_agreed_at ? `동의 (${formatDate(user.marketing_agreed_at, '.')})` : '미동의')},
                {label: '정지일', getValue: user => formatDateTime(user.suspended_at, '.'), isHidden: user => !isSuspended(user)},
                {label: '탈퇴일', getValue: user => formatDateTime(user.deleted_at, '.'), isHidden: user => !isWithdrawn(user)},
                {label: '탈퇴 사유', getValue: user => (user.withdraw_reason ? FormatWithdrawReason[user.withdraw_reason] : '고르지 않음'), isHidden: user => !isWithdrawn(user)},
            ],
        },
        consentRecordsField,
    ],
    destroy: {
        label: '탈퇴 처리',
        isHidden: isWithdrawn,
        getConfirm: user => ({title: `${user.name} 회원을 탈퇴 처리할까요?`, description: getWithdrawDescription(user)}),
    },
    secondaryAction: getSuspensionAction({
        url: '/api/admin/users',
        title: '회원',
        suspendDescription: '회원앱에서 바로 로그아웃되고, 정지를 해제할 때까지 로그인하거나 같은 번호로 다시 가입할 수 없어요. 예약과 이용권은 그대로 남아요.',
    }),
};

function UserIndex() {
    return (
        <AdminIndex
            url="/api/admin/users"
            name="회원"
            unit="명"
            columns={columns}
            initialForm={{status: AccountStatus.ACTIVE, center_id: ''}}
            tabs={getAccountStatusTabs('회원 상태')}
            filters={[adminCenterFilter]}
            sorts={getAccountSorts}
            searchLabel="정확한 이름, 휴대폰, 닉네임 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '탈퇴 처리',
                isHidden: form => form.status !== AccountStatus.ACTIVE,
                getConfirm: count => ({title: `회원 ${count}명을 탈퇴 처리할까요?`, description: withdrawDescription}),
            }}
            panel={panel}
            emptyText="해당하는 회원이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <UserIndex/>
        </Suspense>
    );
}
