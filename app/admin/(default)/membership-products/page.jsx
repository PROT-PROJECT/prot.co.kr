'use client';

import {Suspense} from "react";
import AdminIndex, {getAdminCenterColumn} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {ADMIN_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatWon} from "@/lib/util/utils";
import {adminCenterFilter, adminVisibleTabs} from "@/components/admin/adminFilters";

/*
 * 관리자 회원권 상품 (고객이 고른 시안 A 의 목록과 수정 패널)
 * 목록: GET /api/admin/membership-products (center_id, word, is_visible, order_by, order_direction, page). word 는 상품명만 찾는다. 기본 정렬은 최근 등록순이다
 *   응답에 등록일(created_at)이 없어 등록일 칸을 두지 않았다
 * 노출: 공용 PATCH /api/admin/update (is_visible) 로 목록에서 바로 켜고 끈다
 * 수정: PATCH /api/admin/membership-products/{id} (name, months, price, is_visible 모두 필수). 센터는 바꾸지 않는다. 등록 API 가 없어 추가 버튼을 두지 않는다
 * 삭제: DELETE /api/admin/membership-products (ids). soft delete 이고 막는 조건이 없다. 이미 등록한 회원권은 산 때의 이름, 기간, 가격으로 남는다
 * 순서 위/아래(공용 PATCH /api/admin/sequence, 같은 센터 상품끼리)는 목록 부품에 순서 버튼이 없어 두지 않았다. 노출 순서 정렬로 지금 순서를 본다
 */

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

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <MembershipProductIndex/>
        </Suspense>
    );
}
