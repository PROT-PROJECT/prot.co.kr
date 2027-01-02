'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {accountStatusColumn, consentRecordsField, getAccountSorts, getAccountStatusTabs, getSuspensionAction, isSuspended, isWithdrawn} from "@/components/admin/adminAccounts";
import {tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {FormatGender} from "@/enums/types";
import {AccountStatus} from "@/enums/statuses";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate, formatDateTime, formatMarketingAgreement, formatNullableContact} from "@/lib/util/utils";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const withdrawDescription = '탈퇴 처리한 트레이너는 계정을 복구할 수 없어요. 트레이너 소속은 그대로 남아요.';

const getCenterName = trainer => (trainer.center ? trainer.center.name : EMPTY_CELL_LABEL);

const columns = [
    {key: 'name', label: '트레이너', width: '160fr', render: trainer => <AdminCellText main={trainer.name}/>},
    {key: 'trainer_code', label: '트레이너 코드', width: '110fr', render: trainer => <span className={`block ${tableMainTextClassName}`}>{trainer.trainer_code}</span>},
    {key: 'contact', label: '휴대폰', width: '150fr', render: trainer => <span className={`block ${tableMainTextClassName}`}>{formatNullableContact(trainer.contact)}</span>},
    {key: 'center', label: '지금 센터', width: '140fr', render: trainer => <span className={`block ${tableMainTextClassName}`}>{getCenterName(trainer)}</span>},
    {key: 'created_at', label: '가입일', width: '110fr', render: trainer => <span className={`block ${tableMainTextClassName}`}>{formatDate(trainer.created_at, '.')}</span>},
    {
        key: 'marketing_agreed_at', label: '마케팅 수신', width: '110fr',
        render: trainer => <span className={`block ${tableMainTextClassName} ${trainer.marketing_agreed_at ? '' : tertiaryTextClassName}`}>{formatMarketingAgreement(trainer)}</span>,
    },
    accountStatusColumn,
];

const panel = {
    title: '트레이너 정보',
    getSubtitle: trainer => `${trainer.name} 트레이너`,
    isReadonly: isWithdrawn,
    fields: [
        {type: 'text', key: 'name', label: '이름', required: true, maxLength: 50},
        {type: 'readonly', label: '휴대폰', getValue: trainer => formatNullableContact(trainer.contact), hint: '휴대폰은 로그인에 쓰는 값이라 바꿀 수 없어요.'},
        {type: 'readonly', label: '트레이너 코드', getValue: trainer => trainer.trainer_code, hint: '트레이너 코드는 회원 등록에 쓰는 값이라 바꿀 수 없어요.'},
        {
            type: 'info', rows: [
                {label: '성별', getValue: trainer => FormatGender[trainer.gender]},
                {label: '지금 센터', getValue: getCenterName},
                {label: '가입일', getValue: trainer => formatDateTime(trainer.created_at, '.')},
                {label: '마케팅 수신', getValue: trainer => (trainer.marketing_agreed_at ? `동의 (${formatDate(trainer.marketing_agreed_at, '.')})` : '미동의')},
                {label: '정지일', getValue: trainer => formatDateTime(trainer.suspended_at, '.'), isHidden: trainer => !isSuspended(trainer)},
                {label: '탈퇴일', getValue: trainer => formatDateTime(trainer.deleted_at, '.'), isHidden: trainer => !isWithdrawn(trainer)},
            ],
        },
        consentRecordsField,
    ],
    destroy: {
        label: '탈퇴 처리',
        isHidden: isWithdrawn,
        getConfirm: trainer => ({title: `${trainer.name} 트레이너를 탈퇴 처리할까요?`, description: withdrawDescription}),
    },
    secondaryAction: getSuspensionAction({
        url: '/api/admin/trainers',
        title: '트레이너',
        suspendDescription: '트레이너앱에서 바로 로그아웃되고, 정지를 해제할 때까지 로그인하거나 같은 번호로 다시 가입할 수 없어요. 회원앱 트레이너 목록과 예약에서도 제외돼요. 이미 잡힌 수업은 그대로 남아요.',
    }),
};

function TrainerIndex() {
    return (
        <AdminIndex
            url="/api/admin/trainers"
            name="트레이너"
            unit="명"
            columns={columns}
            initialForm={{status: AccountStatus.ACTIVE, center_id: ''}}
            tabs={getAccountStatusTabs('트레이너 상태')}
            filters={[adminCenterFilter]}
            sorts={getAccountSorts}
            searchLabel="이름, 트레이너 코드, 휴대폰 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '탈퇴 처리',
                isHidden: form => form.status !== AccountStatus.ACTIVE,
                getConfirm: count => ({title: `트레이너 ${count}명을 탈퇴 처리할까요?`, description: withdrawDescription}),
            }}
            panel={panel}
            emptyText="해당하는 트레이너가 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <TrainerIndex/>
        </Suspense>
    );
}
