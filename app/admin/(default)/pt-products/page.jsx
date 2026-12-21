'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import {tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {FormatPtProductType, PtProductType} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatWon, toSelectOptions} from "@/lib/util/utils";
import {adminCenterFilter, adminTrainerFilter, adminVisibleTabs} from "@/components/admin/adminFilters";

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

export default function Page() {
    return (
        <Suspense>
            <PtProductIndex/>
        </Suspense>
    );
}
