'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import {badgeTones, tableMainTextClassName} from "@/components/owner/ownerClassNames";
import {BodyPart, FormatBodyPart, FormatRoutineDifficulty, RoutineDifficulty} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate, formatDateTime, formatHourMinutes, toSelectOptions} from "@/lib/util/utils";
import {adminDotBadgeClassName} from "@/components/admin/adminClassNames";
import {adminCenterFilter} from "@/components/admin/adminFilters";

/*
 * 관리자 루틴 (고객이 고른 시안 A 의 목록과 수정 패널). 트레이너가 회원에게 만든 루틴(트레이너앱의 회원 일지)이다
 * 목록: GET /api/admin/routines (is_draft, center_id, body_part, difficulty, word, order_by, order_direction, page). 검색어는 루틴 이름(title)에서 찾는다
 *   응답에 회원, 트레이너, 센터 객체가 없어(id 만) 회원, 트레이너 칸을 두지 않았다
 * 상세: GET /api/admin/routines/{id} 는 운동(routine_exercises)과 세트를 같이 싣는다
 * 수정: PATCH /api/admin/routines/{id} (title, body_part, difficulty, target_minutes). 부위, 난이도, 목표 시간은 보내지 않으면 지워져 고칠 수 있는 칸으로 둔다
 *   이 세 칸은 저장한 루틴은 필수, 임시저장 루틴은 비울 수 있어 필수 표시를 두지 않고 안내로 알린다. 운동과 세트는 트레이너앱에서 고쳐 값만 보여 준다
 * 삭제: DELETE /api/admin/routines (ids). soft delete 라 회원, 트레이너 목록에서 빠지고 이 루틴으로 남긴 운동 기록에는 제목이 남는다
 * 기간(started_at, ended_at), 트레이너, 회원 조건은 목록 부품에 날짜, 검색 필터가 없어 두지 않았다
 */

const destroyDescription = '회원과 트레이너 목록에서 빠지고, 이 루틴으로 남긴 운동 기록에는 이름이 남아요.';

const isDraft = routine => routine.is_draft === 1;

const bodyPartOptions = toSelectOptions(Object.values(BodyPart), FormatBodyPart);

const difficultyOptions = toSelectOptions(Object.values(RoutineDifficulty), FormatRoutineDifficulty);

const getBodyPartLabel = routine => (routine.body_part === null ? EMPTY_CELL_LABEL : FormatBodyPart[routine.body_part]);

const getDifficultyLabel = routine => (routine.difficulty === null ? EMPTY_CELL_LABEL : FormatRoutineDifficulty[routine.difficulty]);

const getTargetMinutesLabel = routine => (routine.target_minutes === null ? EMPTY_CELL_LABEL : formatHourMinutes(routine.target_minutes));

// 운동마다 순서대로 운동 이름과 세트 수
function RoutineExercises({routine}) {
    if (routine.routine_exercises.length === 0) return '담은 운동이 없어요.';
    return (
        <ol className="flex w-full min-w-0 flex-col gap-[6px]">
            {routine.routine_exercises.map(routineExercise => (
                <li key={routineExercise.id} className="truncate">{routineExercise.exercise.name} {routineExercise.routine_sets.length}세트</li>
            ))}
        </ol>
    );
}

const columns = [
    {key: 'title', label: '루틴', width: '260fr', render: routine => <AdminCellText main={routine.title} sub={`운동 ${routine.routine_exercises_count}개`}/>},
    {key: 'body_part', label: '부위', width: '90fr', render: routine => <span className={`block ${tableMainTextClassName}`}>{getBodyPartLabel(routine)}</span>},
    {key: 'difficulty', label: '난이도', width: '90fr', render: routine => <span className={`block ${tableMainTextClassName}`}>{getDifficultyLabel(routine)}</span>},
    {key: 'target_minutes', label: '목표 시간', width: '100fr', render: routine => <span className={`block ${tableMainTextClassName}`}>{getTargetMinutesLabel(routine)}</span>},
    {key: 'created_at', label: '작성일', width: '110fr', render: routine => <span className={`block ${tableMainTextClassName}`}>{formatDate(routine.created_at, '.')}</span>},
    {
        key: 'is_draft', label: '상태', width: '96px',
        render: routine => (isDraft(routine)
            ? <OwnerDotBadge label="임시저장" tone={badgeTones.warning} className={adminDotBadgeClassName}/>
            : <OwnerDotBadge label="저장" tone={badgeTones.success} className={adminDotBadgeClassName}/>),
    },
];

const panel = {
    title: '루틴 정보',
    getSubtitle: routine => routine.title,
    fields: [
        {type: 'text', key: 'title', label: '루틴 이름', required: true, maxLength: 50},
        {
            type: 'pair', fields: [
                {type: 'select', key: 'body_part', label: '부위', options: bodyPartOptions},
                {type: 'select', key: 'difficulty', label: '난이도', options: difficultyOptions},
            ],
        },
        {type: 'number', key: 'target_minutes', label: '목표 시간', suffix: '분', hint: '1분부터 999분까지예요. 부위, 난이도, 목표 시간은 임시저장 루틴만 비워둘 수 있어요.'},
        {
            type: 'info', rows: [
                {label: '상태', getValue: routine => (isDraft(routine) ? '임시저장' : '저장')},
                {label: '작성일', getValue: routine => formatDateTime(routine.created_at, '.')},
                {label: '수정일', getValue: routine => formatDateTime(routine.updated_at, '.')},
            ],
        },
        {type: 'readonly', label: '운동', getValue: routine => <RoutineExercises routine={routine}/>, hint: '운동과 세트는 트레이너앱에서 고칠 수 있어요.'},
    ],
    destroy: {
        label: '삭제',
        getConfirm: routine => ({title: `${routine.title} 루틴을 삭제할까요?`, description: destroyDescription}),
    },
};

function RoutineIndex() {
    return (
        <AdminIndex
            url="/api/admin/routines"
            name="루틴"
            unit="개"
            columns={columns}
            initialForm={{is_draft: '', center_id: '', body_part: '', difficulty: ''}}
            tabs={{key: 'is_draft', label: '저장 상태', items: [{value: '', label: '전체'}, {value: '0', label: '저장'}, {value: '1', label: '임시저장'}]}}
            filters={[
                adminCenterFilter,
                {key: 'body_part', label: '부위', allLabel: '부위 전체', options: bodyPartOptions},
                {key: 'difficulty', label: '난이도', allLabel: '난이도 전체', options: difficultyOptions},
            ]}
            sorts={[
                {value: '', label: '작성일 ↓'},
                {value: 'created_at:asc', label: '작성일 ↑'},
                {value: 'title:asc', label: '이름 ↑'},
                {value: 'title:desc', label: '이름 ↓'},
            ]}
            searchLabel="루틴 이름 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `루틴 ${count}개를 삭제할까요?`, description: destroyDescription}),
            }}
            panel={panel}
            emptyText="해당하는 루틴이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <RoutineIndex/>
        </Suspense>
    );
}
