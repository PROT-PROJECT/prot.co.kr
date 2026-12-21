'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";

const destroyDescription = '삭제한 자격증은 트레이너 프로필에서 빠지고 되돌릴 수 없어요.';

const isVerified = certificate => certificate.verified_at !== null;

const getTrainerName = certificate => certificate.trainer_profile.trainer.name;

const columns = [
    {key: 'name', label: '자격증', width: '240fr', render: certificate => <AdminCellText main={certificate.name} sub={certificate.issuer}/>},
    {key: 'trainer', label: '트레이너', width: '140fr', render: certificate => <span className={`block ${tableMainTextClassName}`}>{getTrainerName(certificate)}</span>},
    {key: 'acquired_year', label: '취득연도', width: '100fr', render: certificate => <span className={`block ${tableMainTextClassName}`}>{certificate.acquired_year}년</span>},
    {
        key: 'verified_at', label: '인증일', width: '110fr',
        render: certificate => <span className={`block ${tableMainTextClassName}`}>{isVerified(certificate) ? formatDate(certificate.verified_at, '.') : EMPTY_CELL_LABEL}</span>,
    },
    {
        key: 'status', label: '인증', width: '96px',
        render: certificate => (isVerified(certificate)
            ? <OwnerDotBadge label="인증 완료" tone={badgeTones.success} className={adminDotBadgeClassName}/>
            : <OwnerDotBadge label="인증 전" tone={badgeTones.inactive} className={adminDotBadgeClassName}/>),
    },
];

const panel = {
    title: '자격증 정보',
    getSubtitle: certificate => `${getTrainerName(certificate)} 트레이너`,
    fields: [
        {
            type: 'pair', fields: [
                {type: 'text', key: 'name', label: '자격증', required: true, maxLength: 50},
                {type: 'text', key: 'issuer', label: '발행처', required: true, maxLength: 50},
            ],
        },
        {type: 'number', key: 'acquired_year', label: '취득연도', required: true, suffix: '년', placeholder: '예: 2020', hint: '4자리 연도로 넣고, 올해까지 넣을 수 있어요.'},
        {type: 'datetime', key: 'verified_at', label: '인증 시각', hint: '인증한 시각을 넣으면 인증 완료가 돼요. 비우고 저장하면 인증 전으로 돌아가요.'},
    ],
    destroy: {
        label: '삭제',
        getConfirm: certificate => ({title: `${certificate.name} 자격증을 삭제할까요?`, description: destroyDescription}),
    },
};

function TrainerCertificateIndex() {
    return (
        <AdminIndex
            url="/api/admin/trainer-certificates"
            name="자격증"
            unit="개"
            columns={columns}
            initialForm={{is_verified: ''}}
            tabs={{key: 'is_verified', label: '인증 상태', items: [{value: '', label: '전체'}, {value: '0', label: '인증 전'}, {value: '1', label: '인증 완료'}]}}
            sorts={[
                {value: '', label: '등록일 ↓'},
                {value: 'created_at:asc', label: '등록일 ↑'},
                {value: 'acquired_year:desc', label: '취득연도 ↓'},
                {value: 'acquired_year:asc', label: '취득연도 ↑'},
            ]}
            searchLabel="자격증, 발행처, 트레이너 이름 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `자격증 ${count}개를 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 자격증이 없어요."
        />
    );
}

export default function Page() {
    return (
        <Suspense>
            <TrainerCertificateIndex/>
        </Suspense>
    );
}
