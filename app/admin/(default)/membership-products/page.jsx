'use client';

import {Suspense} from "react";
import AdminIndex, {getAdminCenterColumn} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {ADMIN_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatWon} from "@/lib/util/utils";
import {adminCenterFilter, adminVisibleTabs} from "@/components/admin/adminFilters";

const destroyDescription = '이미 등록한 회원권은 산 때의 이름, 기간, 가격으로 남아요.';

const columns = [
    {key: 'name', label: '상품명', width: '240fr', render: product => <span className={`block font-semibold ${tableMainTextClassName}`}>{product.name}</span>},
    getAdminCenterColumn('150fr'),
    {key: 'months', label: '이용 기간', width: '100fr', render: product => <span className={`block ${tableMainTextClassName}`}>{product.months}개월</span>},
    {key: 'price', label: '판매 가격', width: '130fr', render: product => <span className={`block ${tableMainTextClassName}`}>{formatWon(product.price)}</span>},
    {key: 'is_visible', label: '노출', width: '80px', isToggle: true},
];

const panel = {
    title: '회원권 상품 정보',
    getSubtitle: product => product.name,
    fields: [
        {type: 'text', key: 'name', label: '상품명', required: true, maxLength: 50},
        {
            type: 'pair', fields: [
                {type: 'number', key: 'months', label: '이용 기간', required: true, suffix: '개월'},
                {type: 'number', key: 'price', label: '판매 가격', required: true, suffix: '원'},
            ],
        },
        {type: 'switch', key: 'is_visible', label: '노출', required: true},
        {
            type: 'info', rows: [
                {label: '센터', getValue: product => product.center.name},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        getConfirm: product => ({title: `${product.name} 상품을 삭제할까요?`, description: destroyDescription}),
    },
};

function MembershipProductIndex() {
    return (
        <AdminIndex
            url="/api/admin/membership-products"
            name="회원권 상품"
            unit="개"
            columns={columns}
            initialForm={{is_visible: '', center_id: ''}}
            tabs={adminVisibleTabs}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '등록순 ↓'},
                {value: 'id:asc', label: '등록순 ↑'},
                {value: 'order:asc', label: '노출 순서'},
                {value: 'price:desc', label: '판매 가격 ↓'},
                {value: 'price:asc', label: '판매 가격 ↑'},
            ]}
            searchLabel="상품명 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `회원권 상품 ${count}개를 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 회원권 상품이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <MembershipProductIndex/>
        </Suspense>
    );
}
