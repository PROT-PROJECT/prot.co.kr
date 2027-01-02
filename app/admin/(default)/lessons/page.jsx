'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName, tableSubTextClassName} from "@/components/owner/ownerClassNames";
import {FormatLessonStatus, LessonStatus} from "@/enums/statuses";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {addHyphen, formatDateTime, formatNullableDateTime, formatNullableMinutes, formatScheduledTime, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

const statusBadgeTones = {
    [LessonStatus.SCHEDULED]: badgeTones.warning,
    [LessonStatus.IN_PROGRESS]: badgeTones.warning,
    [LessonStatus.COMPLETED]: badgeTones.success,
    [LessonStatus.CANCELED]: badgeTones.inactive,
};

const statusOptions = toSelectOptions(Object.values(LessonStatus), FormatLessonStatus);

// 수업일지는 시작하지 않은 수업이면 없다
const getJournalLabel = lesson => {
    if (lesson.journal === null) return EMPTY_CELL_LABEL;
    return lesson.journal.written_at === null ? '미작성' : `작성완료 (${formatDateTime(lesson.journal.written_at, '.')})`;
};

const columns = [
    {key: 'center_user', label: '회원', width: '150fr', render: lesson => <AdminCellText main={lesson.center_user.name} sub={addHyphen(lesson.center_user.contact)}/>},
    {key: 'trainer', label: '트레이너', width: '120fr', render: lesson => <span className={`block ${tableMainTextClassName}`}>{lesson.trainer.name}</span>},
    {key: 'round', label: '회차', width: '72px', render: lesson => <span className={`block ${tableMainTextClassName}`}>{lesson.round}회차</span>},
    {key: 'scheduled_started_at', label: '수업 일시', width: '200fr', render: lesson => <span className={`block ${tableMainTextClassName}`}>{formatScheduledTime(lesson)}</span>},
    {key: 'duration_minutes', label: '운동 시간', width: '100fr', render: lesson => <span className={`block ${tableMainTextClassName}`}>{formatNullableMinutes(lesson.duration_minutes)}</span>},
    {
        key: 'status', label: '상태', width: '110px',
        render: lesson => (
            <div className="flex min-w-0 flex-col items-start gap-[2px]">
                <OwnerDotBadge label={FormatLessonStatus[lesson.status]} tone={statusBadgeTones[lesson.status]} className={adminDotBadgeClassName}/>
                {lesson.is_late_canceled === 1 && <span className={tableSubTextClassName}>늦은 취소</span>}
            </div>
        ),
    },
];

const getSaveConfirm = (lesson, formValues) => {
    if (lesson.journal === null || lesson.status === LessonStatus.SCHEDULED || formValues.status !== LessonStatus.SCHEDULED) return null;
    return {title: '수업을 예정으로 되돌릴까요?', description: '이 수업의 수업일지가 삭제돼요. 트레이너가 수업을 다시 시작하면 수업일지를 새로 작성해요.'};
};

const panel = {
    title: '수업 정보',
    getSubtitle: lesson => `${lesson.center_user.name} 회원 ${lesson.round}회차`,
    fields: [
        {
            type: 'info', rows: [
                {label: '트레이너', getValue: lesson => lesson.trainer.name},
                {label: '이용권', getValue: lesson => lesson.pt_ticket.name},
                {label: '남은 횟수', getValue: lesson => `${lesson.pt_ticket.remaining_count}회 / ${lesson.pt_ticket.lesson_count}회`},
                {label: '실제 시작', getValue: lesson => formatNullableDateTime(lesson.started_at)},
                {label: '실제 종료', getValue: lesson => formatNullableDateTime(lesson.ended_at)},
                {label: '운동 시간', getValue: lesson => formatNullableMinutes(lesson.duration_minutes)},
                {label: '수업일지', getValue: getJournalLabel},
            ],
        },
        {
            type: 'select', key: 'status', label: '상태', required: true, options: statusOptions,
            hint: '취소로 바꾸면 이용권 횟수를 돌려줘요. 늦은 취소는 취소한 수업만 켤 수 있고 횟수를 쓴 것으로 세요. 회원이 취소한 예약의 수업은 상태를 바꿀 수 없어요. 진행 중은 실제 시작 시각이 있는 수업만 고를 수 있어요.',
        },
        // 서버는 취소가 아닌 수업에 늦은 취소(1)가 오면 거절하고, 0 이면 지운다. 상태를 취소에서 다른 값으로 바꾸면 스위치가 켜져 있어도 0 을 보낸다
        {type: 'switch', key: 'is_late_canceled', label: '늦은 취소', toPayload: (isLateCanceled, values) => (values.status === LessonStatus.CANCELED && isLateCanceled ? 1 : 0)},
        {type: 'datetime', key: 'scheduled_started_at', label: '예정 시작', required: true},
        {type: 'datetime', key: 'scheduled_ended_at', label: '예정 종료', required: true, hint: '예정 시작보다 늦어야 하고, 트레이너의 다른 수업과 겹칠 수 없어요. 예정, 진행 중 수업은 이용권 기간 안이어야 해요.'},
    ],
    save: {getConfirm: getSaveConfirm},
};

function LessonIndex() {
    return (
        <AdminIndex
            url="/api/admin/lessons"
            name="수업"
            unit="건"
            columns={columns}
            initialForm={{status: '', center_id: ''}}
            tabs={{key: 'status', label: '수업 상태', items: [{value: '', label: '전체'}, ...statusOptions]}}
            filters={[adminCenterFilter]}
            sorts={[
                {value: '', label: '등록일 ↓'},
                {value: 'scheduled_started_at:desc', label: '수업 일시 ↓'},
                {value: 'scheduled_started_at:asc', label: '수업 일시 ↑'},
            ]}
            panel={panel}
            emptyText="해당하는 수업이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <LessonIndex/>
        </Suspense>
    );
}
