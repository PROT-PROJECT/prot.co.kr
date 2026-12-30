'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatPtProductType, PtProductType} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatWon, toSelectOptions} from "@/lib/util/utils";
import {adminCenterFilter, adminTrainerFilter, adminVisibleTabs} from "@/components/admin/adminFilters";

/*
 * 관리자 PT 상품 (고객이 고른 시안 A 의 목록과 수정 패널)
 * 목록: GET /api/admin/pt-products (center_id, trainer_id, type, is_visible, word, order_by, order_direction, page). word 는 상품명만 찾는다. 기본 정렬은 최근 등록순이다
 *   여러 센터에 소속된 트레이너의 같은 이름 상품을 구분할 수 있게 센터 칸을 둔다 (관리자 응답의 center). 응답에 등록일(created_at)이 없어 등록일 칸은 두지 않았다
 *   트레이너 필터는 트레이너 목록 API 가 탈퇴하지 않은 트레이너만 줘서 탈퇴한 트레이너의 상품은 고를 수 없다
 * 노출: 공용 PATCH /api/admin/update (is_visible) 로 목록에서 바로 켜고 끈다
 * 수정: PATCH /api/admin/pt-products/{id} (name, subtitle, lesson_count, lesson_minutes, price, valid_months, is_visible). subtitle 만 비워도 되고 보내지 않으면 지워진다
 *   종류(type)는 받지 않고 판매 가격으로 다시 정한다 (0원이면 무료 체험). 센터, 트레이너는 바꾸지 않는다. 등록 API 가 없어 추가 버튼을 두지 않는다
 * 삭제: DELETE /api/admin/pt-products (ids). soft delete 이고 막는 조건이 없다. 이미 만든 PT 이용권은 산 때의 이름, 횟수, 가격으로 남는다
 * 순서 위/아래(공용 PATCH /api/admin/sequence, 같은 센터 같은 종류끼리)는 목록 부품에 순서 버튼이 없어 두지 않았다. 노출 순서 정렬로 지금 순서를 본다
 */

const destroyDescription = '이미 만든 PT 이용권은 산 때의 이름, 횟수, 가격으로 남아요.';

const typeOptions = toSelectOptions(Object.values(PtProductType), FormatPtProductType);

const columns = [
    {key: 'name', label: '상품명', width: '230fr', render: product => <AdminCellText main={product.name} sub={product.subtitle ?? EMPTY_CELL_LABEL}/>},
    getAdminCenterColumn('130fr'),
    {key: 'trainer', label: '트레이너', width: '120fr', render: product => <span className={`block ${tableMainTextClassName}`}>{product.trainer.name}</span>},
    {key: 'type', label: '종류', width: '100fr', render: product => <span className={`block ${tableMainTextClassName}`}>{FormatPtProductType[product.type]}</span>},
    {key: 'lesson_count', label: '레슨', width: '100fr', render: product => <AdminCellText main={`${product.lesson_count}회`} sub={`1회 ${product.lesson_minutes}분`}/>},
    {key: 'price', label: '판매 가격', width: '130fr', render: product => <span className={`block ${tableMainTextClassName}`}>{formatWon(product.price)}</span>},
    {key: 'is_visible', label: '노출', width: '80px', isToggle: true},
];

const panel = {
    title: 'PT 상품 정보',
    getSubtitle: product => product.name,
    fields: [
        {
            type: 'pair', fields: [
                {type: 'text', key: 'name', label: '상품명', required: true, maxLength: 50},
                {type: 'text', key: 'subtitle', label: '보조문구', maxLength: 50},
            ],
        },
        {
            type: 'pair', fields: [
                {type: 'number', key: 'lesson_count', label: '레슨 횟수', required: true, suffix: '회'},
                {type: 'number', key: 'lesson_minutes', label: '1회당 시간', required: true, suffix: '분'},
            ],
        },
        {
            type: 'pair', fields: [
                {type: 'number', key: 'price', label: '판매 가격', required: true, suffix: '원', hint: '0원으로 저장하면 무료 체험 상품이 돼요.'},
                {type: 'number', key: 'valid_months', label: '유효 기간', required: true, suffix: '개월'},
            ],
        },
        {type: 'switch', key: 'is_visible', label: '노출', required: true},
        {
            type: 'info', rows: [
                {label: '센터', getValue: product => product.center.name},
                {label: '트레이너', getValue: product => product.trainer.name},
                {label: '종류', getValue: product => FormatPtProductType[product.type]},
                {label: '회당 금액', getValue: product => formatWon(product.price_per_lesson)},
                // 일수, 기간 없는 상품은 위 '유효 기간'이 0개월이라 실제 기간을 따로 보인다
                {label: '실제 기간', getValue: product => (product.valid_days === 0 ? '기간 없음' : `${product.valid_days}일`), isHidden: product => (product.valid_days ?? null) === null},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        getConfirm: product => ({title: `${product.name} 상품을 삭제할까요?`, description: destroyDescription}),
    },
};

function PtProductIndex() {
    return (
        <AdminIndex
            url="/api/admin/pt-products"
            name="PT 상품"
            unit="개"
            columns={columns}
            initialForm={{is_visible: '', center_id: '', trainer_id: '', type: ''}}
            tabs={adminVisibleTabs}
            filters={[
                adminCenterFilter,
                adminTrainerFilter,
                {key: 'type', label: '종류', allLabel: '종류 전체', options: typeOptions},
            ]}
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
                getConfirm: count => ({title: `PT 상품 ${count}개를 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 PT 상품이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <PtProductIndex/>
        </Suspense>
    );
}
