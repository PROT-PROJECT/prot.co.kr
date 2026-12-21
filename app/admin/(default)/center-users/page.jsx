'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import {withAccountStatus} from "@/components/admin/adminAccounts";
import {tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {addHyphen, formatDate, formatDateTime} from "@/lib/util/utils";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const destroyDescription = '예정된 수업이 있는 회원은 삭제할 수 없어요. 삭제한 회원은 센터 회원 목록에서 빠지고 회원권, PT 이용권, 결제, 수업 기록은 남아요.';

const isLinked = centerUser => centerUser.user_id !== null;

const getLinkLabel = centerUser => (isLinked(centerUser) ? '연동됨' : '연동필요');

const getUserLabel = centerUser => (centerUser.user === null ? '연동필요' : withAccountStatus(centerUser.user.name, centerUser.user));

const columns = [
    {key: 'name', label: '회원', width: '220fr', render: centerUser => <AdminCellText main={centerUser.name}/>},
    {key: 'contact', label: '휴대폰', width: '150fr', render: centerUser => <span className={`block ${tableMainTextClassName}`}>{addHyphen(centerUser.contact)}</span>},
    getAdminCenterColumn('160fr'),
    {key: 'joined_on', label: '가입일', width: '110fr', render: centerUser => <span className={`block ${tableMainTextClassName}`}>{formatDate(centerUser.joined_on, '.')}</span>},
    {
        key: 'user_id', label: '앱 연동', width: '100fr',
        render: centerUser => <span className={`block ${tableMainTextClassName} ${isLinked(centerUser) ? '' : tertiaryTextClassName}`}>{getLinkLabel(centerUser)}</span>,
    },
];

const panel = {
    title: '센터 회원 정보',
    getSubtitle: centerUser => `${centerUser.name} 회원`,
    fields: [
        {
            type: 'pair', fields: [
                {type: 'readonly', label: '이름', getValue: centerUser => centerUser.name},
                {type: 'readonly', label: '휴대폰', getValue: centerUser => addHyphen(centerUser.contact)},
            ],
        },
        {type: 'date', key: 'joined_on', label: '가입일', required: true},
        {
            type: 'info', rows: [
                {label: '센터', getValue: centerUser => centerUser.center.name},
                {label: '앱 계정', getValue: getUserLabel},
                {label: '등록일', getValue: centerUser => formatDateTime(centerUser.created_at, '.')},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        getConfirm: centerUser => ({title: `${centerUser.name} 회원을 삭제할까요?`, description: destroyDescription}),
    },
};

function CenterUserIndex() {
    return (
        <AdminIndex
            url="/api/admin/center-users"
            name="센터 회원"
            unit="명"
            columns={columns}
            initialForm={{center_id: ''}}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '최근 등록순'},
                {value: 'joined_on:desc', label: '가입일 ↓'},
                {value: 'joined_on:asc', label: '가입일 ↑'},
                {value: 'name:asc', label: '이름 ↑'},
                {value: 'name:desc', label: '이름 ↓'},
            ]}
            searchLabel="정확한 이름, 휴대폰 검색"
            searchMaxLength={NAME_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `센터 회원 ${count}명을 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 센터 회원이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <CenterUserIndex/>
        </Suspense>
    );
}
