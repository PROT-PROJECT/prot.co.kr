'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {addHyphen, formatDate, formatDateTime} from "@/lib/util/utils";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const withdrawDescription = '탈퇴 처리한 대표는 대표 웹에 로그인할 수 없고 계정을 복구할 수 없어요. 대표의 센터는 그대로 남아요. 이용요금을 결제하고 있는 센터의 대표는 해지를 접수하고 이용이 끝난 뒤에 탈퇴 처리할 수 있어요.';

const getCenterName = owner => (owner.center ? owner.center.name : EMPTY_CELL_LABEL);

const columns = [
    {key: 'name', label: '대표', width: '240fr', render: owner => <AdminCellText main={owner.name} sub={owner.email}/>},
    {key: 'contact', label: '휴대폰', width: '150fr', render: owner => <span className={`block ${tableMainTextClassName}`}>{addHyphen(owner.contact)}</span>},
    {key: 'center', label: '지금 센터', width: '160fr', render: owner => <span className={`block ${tableMainTextClassName}`}>{getCenterName(owner)}</span>},
    {key: 'created_at', label: '가입일', width: '110fr', render: owner => <span className={`block ${tableMainTextClassName}`}>{formatDate(owner.created_at, '.')}</span>},
];

const panel = {
    title: '대표 정보',
    getSubtitle: owner => `${owner.name} 대표`,
    fields: [
        {type: 'text', key: 'name', label: '이름', required: true, maxLength: 50},
        {type: 'readonly', label: '이메일', getValue: owner => owner.email, hint: '이메일은 가입 때 넣은 값이라 바꿀 수 없어요.'},
        {type: 'readonly', label: '휴대폰', getValue: owner => addHyphen(owner.contact), hint: '휴대폰은 가입 때 인증한 값이라 바꿀 수 없어요.'},
        {
            type: 'info', rows: [
                {label: '지금 센터', getValue: getCenterName},
                {label: '가입일', getValue: owner => formatDateTime(owner.created_at, '.')},
            ],
        },
    ],
    destroy: {
        label: '탈퇴 처리',
        getConfirm: owner => ({title: `${owner.name} 대표를 탈퇴 처리할까요?`, description: withdrawDescription}),
    },
};

function OwnerIndex() {
    return (
        <AdminIndex
            url="/api/admin/owners"
            name="대표"
            unit="명"
            columns={columns}
            initialForm={{center_id: ''}}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '가입일 ↓'},
                {value: 'created_at:asc', label: '가입일 ↑'},
                {value: 'name:asc', label: '이름 ↑'},
                {value: 'name:desc', label: '이름 ↓'},
            ]}
            searchLabel="이름, 이메일, 휴대폰 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '탈퇴 처리',
                getConfirm: count => ({title: `대표 ${count}명을 탈퇴 처리할까요?`, description: withdrawDescription}),
            }}
            panel={panel}
            emptyText="해당하는 대표가 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <OwnerIndex/>
        </Suspense>
    );
}
