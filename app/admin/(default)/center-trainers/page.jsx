'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText, getAdminCenterColumn} from "@/components/admin/AdminIndex";
import {isWithdrawn, withAccountStatus} from "@/components/admin/adminAccounts";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {CenterTrainerStatus, FormatCenterTrainerStatus} from "@/enums/statuses";
import {FormatGender} from "@/enums/types";
import {formatDate, formatDateTime, formatNullableContact, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

/*
 * 관리자 트레이너 소속 (고객이 고른 시안 A 의 목록과 트레이너 소속 패널. 회원 화면과 같은 짜임)
 * 목록: GET /api/admin/center-trainers (center_id, status, order_by, order_direction, page). 검색어(word)를 받지 않아 검색칸을 두지 않았다
 *   정렬은 서버가 받는 id, joined_on 중 입사일만 둔다. 기본 정렬은 소속을 더한 순(created_at)이고 created_at 은 응답에 없다
 *   트레이너가 탈퇴해도 소속 행은 남고 응답의 trainer 에 탈퇴 시각(deleted_at)이 온다. 탈퇴하거나 이용이 정지된 트레이너는 트레이너 코드 뒤에 (탈퇴), (정지)를 붙인다
 * 수정: PATCH /api/admin/center-trainers/{id} (status, joined_on). 저장하면 서버가 그 트레이너의 지금 센터를 다시 정한다
 *   지금 센터의 소속이 퇴사가 되면 남은 활동중 소속 중 가장 최근에 더한 센터로, 없으면 비운다 (CenterTrainer::reassignCurrentCenter)
 *   대표 퇴사 처리와 같이 그 센터에 예정 수업이나 대기 중인 예약 신청이 있으면 서버가 퇴사로 바꾸지 않는다 (정해야할것 11-K, 07-12)
 * 삭제: DELETE /api/admin/center-trainers (ids). 행을 지우고(soft delete 아님) 막는 조건이 없어 활동중 소속도 지운다. 지운 뒤 지금 센터를 같은 방식으로 다시 정한다
 */

// 퇴사 소속을 지우면 퇴사한 센터를 다시 추가하지 못하게 막던 기록(정해야할것 02-E)이 없어져 트레이너가 그 센터를 다시 추가할 수 있다
const destroyDescription = '삭제한 소속은 되돌릴 수 없어요. 트레이너의 지금 센터 소속을 삭제하면 남은 활동중 소속 중 가장 최근에 더한 센터가 지금 센터가 돼요. 퇴사 소속을 삭제하면 트레이너가 그 센터를 다시 추가할 수 있어요.';

// 상태 뱃지 색. 대표 웹 트레이너 관리(TrainerBoard)와 같다
const statusBadgeTones = {
    [CenterTrainerStatus.ACTIVE]: badgeTones.success,
    [CenterTrainerStatus.ON_LEAVE]: badgeTones.warning,
    [CenterTrainerStatus.RESIGNED]: badgeTones.inactive,
};

const statusOptions = toSelectOptions(Object.values(CenterTrainerStatus), FormatCenterTrainerStatus);

const getTrainerCode = centerTrainer => withAccountStatus(centerTrainer.trainer.trainer_code, centerTrainer.trainer);

const columns = [
    {key: 'trainer', label: '트레이너', width: '200fr', render: centerTrainer => <AdminCellText main={centerTrainer.trainer.name} sub={getTrainerCode(centerTrainer)}/>},
    {key: 'contact', label: '휴대폰', width: '150fr', render: centerTrainer => <span className={`block ${tableMainTextClassName}`}>{formatNullableContact(centerTrainer.trainer.contact)}</span>},
    getAdminCenterColumn('180fr'),
    {key: 'joined_on', label: '입사일', width: '110fr', render: centerTrainer => <span className={`block ${tableMainTextClassName}`}>{formatDate(centerTrainer.joined_on, '.')}</span>},
    {
        key: 'status', label: '상태', width: '96px',
        render: centerTrainer => <OwnerDotBadge label={FormatCenterTrainerStatus[centerTrainer.status]} tone={statusBadgeTones[centerTrainer.status]} className={adminDotBadgeClassName}/>,
    },
];

const panel = {
    title: '트레이너 소속 정보',
    getSubtitle: centerTrainer => `${centerTrainer.trainer.name} 트레이너, ${centerTrainer.center.name}`,
    fields: [
        {
            type: 'select', key: 'status', label: '상태', required: true, options: statusOptions,
            hint: '예정된 수업이나 대기 중인 예약 신청이 있으면 퇴사로 바꿀 수 없어요. 지금 센터의 소속을 퇴사로 바꾸면 남은 활동중 소속 중 가장 최근에 더한 센터가 지금 센터가 돼요.',
        },
        {type: 'date', key: 'joined_on', label: '입사일', required: true},
        {
            type: 'info', rows: [
                {label: '트레이너', getValue: centerTrainer => centerTrainer.trainer.name},
                {label: '트레이너 코드', getValue: centerTrainer => centerTrainer.trainer.trainer_code},
                {label: '휴대폰', getValue: centerTrainer => formatNullableContact(centerTrainer.trainer.contact)},
                {label: '성별', getValue: centerTrainer => FormatGender[centerTrainer.trainer.gender]},
                {label: '센터', getValue: centerTrainer => centerTrainer.center.name},
                {label: '탈퇴일', getValue: centerTrainer => formatDateTime(centerTrainer.trainer.deleted_at, '.'), isHidden: centerTrainer => !isWithdrawn(centerTrainer.trainer)},
            ],
        },
    ],
    destroy: {
        label: '삭제',
        getConfirm: centerTrainer => ({title: `${centerTrainer.trainer.name} 트레이너의 ${centerTrainer.center.name} 소속을 삭제할까요?`, description: destroyDescription}),
    },
};

function CenterTrainerIndex() {
    return (
        <AdminIndex
            url="/api/admin/center-trainers"
            name="트레이너 소속"
            unit="건"
            columns={columns}
            initialForm={{status: '', center_id: ''}}
            tabs={{key: 'status', label: '소속 상태', items: [{value: '', label: '전체'}, ...statusOptions]}}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '최근 등록순'},
                {value: 'joined_on:desc', label: '입사일 ↓'},
                {value: 'joined_on:asc', label: '입사일 ↑'},
            ]}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `트레이너 소속 ${count}건을 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 트레이너 소속이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <CenterTrainerIndex/>
        </Suspense>
    );
}
