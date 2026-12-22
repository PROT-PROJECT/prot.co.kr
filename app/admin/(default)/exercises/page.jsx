'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {BodyPart, FormatBodyPart} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {toSelectOptions} from "@/lib/util/utils";

/*
 * 관리자 기구 라이브러리 (고객이 고른 시안 A 의 목록과 수정 패널). 메뉴 이름은 트레이너앱 기구 라이브러리와 맞췄고 행은 운동이다 (사용자 지시 12-14)
 * 전체 공용 목록이라 관리자가 등록하고, 센터는 그중 가진 운동(보유 기구)을 대표 웹 설정 보유 기구 탭과 트레이너앱 기구 라이브러리에서 고른다 (고객 요청 12-11, 정해야할것 확정된 것 09-A)
 *   새로 등록한 운동은 어느 센터의 보유 기구에도 들어가지 않아서(정해야할것 09-O) 등록 패널의 운동 이름 칸 아래에 안내를 둔다
 *   트레이너앱 운동 추가, 기구 라이브러리, 대표 웹 보유 기구 표가 이 순서(order 작은 값부터)로 보여 준다
 * 목록: GET /api/admin/exercises (part, word, order_by, order_direction, page). 검색어는 운동 이름과 기구에서 찾는다. 기본 정렬은 순서(order)다
 *   부위는 8개라 탭 대신 필터로 둔다
 * 등록: POST /api/admin/exercises, 수정: PATCH /api/admin/exercises/{id} (name, equipment, part, order). 기구와 순서는 보내지 않으면 지워져(순서는 맨 뒤로 다시 매긴다) 고칠 수 있는 칸으로 둔다
 *   순서는 비우면 등록은 맨 뒤에 두고 수정은 맨 뒤로 옮겨서, 같은 칸을 등록과 수정에 안내만 다르게 따로 둔다
 * 삭제: DELETE /api/admin/exercises (ids). soft delete 라 운동 추가, 기구 라이브러리, 대표 웹 보유 기구 표에서만 빠지고 이 운동을 쓴 루틴과 수업일지에는 이름이 남는다
 * 순서 위/아래(PATCH /api/admin/sequence)는 목록 부품에 버튼이 없어 순서 칸 숫자로 바꾼다
 */

const destroyDescription = '트레이너앱과 대표 웹의 운동 목록에서 빠지고, 이 운동을 쓴 루틴과 수업일지에는 이름이 남아요.';

const partOptions = toSelectOptions(Object.values(BodyPart), FormatBodyPart);

const columns = [
    {key: 'order', label: '순서', width: '72px', render: exercise => <span className={`block ${tableMainTextClassName}`}>{exercise.order}</span>},
    {key: 'name', label: '운동 이름', width: '260fr', render: exercise => <AdminCellText main={exercise.name}/>},
    {
        key: 'equipment', label: '기구', width: '200fr',
        render: exercise => <span className={`block ${tableMainTextClassName} ${exercise.equipment === null ? tertiaryTextClassName : ''}`}>{exercise.equipment ?? EMPTY_CELL_LABEL}</span>,
    },
    {key: 'part', label: '부위', width: '120fr', render: exercise => <span className={`block ${tableMainTextClassName}`}>{FormatBodyPart[exercise.part]}</span>},
];

const panel = {
    title: '운동 정보',
    createTitle: '운동 추가',
    getSubtitle: exercise => exercise.name,
    fields: [
        {type: 'text', key: 'name', label: '운동 이름', required: true, maxLength: 50, isCreateOnly: true, hint: '새로 추가한 운동은 센터 보유 기구에 자동으로 추가되지 않아요. 트레이너앱 기구 라이브러리나 대표 웹 설정 보유 기구 탭에서 추가하면 그 센터 운동 추가에 표시돼요.'},
        {type: 'text', key: 'name', label: '운동 이름', required: true, maxLength: 50, isEditOnly: true},
        {type: 'text', key: 'equipment', label: '기구', maxLength: 50},
        {type: 'select', key: 'part', label: '부위', required: true, options: partOptions},
        {type: 'number', key: 'order', label: '순서', isCreateOnly: true, hint: '작은 숫자가 위에 와요. 비우면 맨 뒤에 둬요.'},
        {type: 'number', key: 'order', label: '순서', isEditOnly: true, hint: '작은 숫자가 위에 와요. 비우면 맨 뒤로 옮겨요.'},
    ],
    destroy: {
        label: '삭제',
        getConfirm: exercise => ({title: `${exercise.name} 운동을 삭제할까요?`, description: destroyDescription}),
    },
};

function ExerciseIndex() {
    return (
        <AdminIndex
            url="/api/admin/exercises"
            name="운동"
            unit="개"
            columns={columns}
            initialForm={{part: ''}}
            filters={[{key: 'part', label: '부위', allLabel: '부위 전체', options: partOptions}]}
            sorts={[
                {value: '', label: '순서 ↑'},
                {value: 'order:desc', label: '순서 ↓'},
                {value: 'name:asc', label: '이름 ↑'},
                {value: 'name:desc', label: '이름 ↓'},
            ]}
            searchLabel="운동 이름, 기구 검색"
            searchMaxLength={ADMIN_SEARCH_WORD_MAX_LENGTH}
            bulkDestroy={{
                label: '삭제',
                getConfirm: count => ({title: `운동 ${count}개를 삭제할까요?`, description: destroyDescription}),
            }}
            createLabel="운동 추가"
            panel={panel}
            emptyText="해당하는 운동이 없어요."
        />
    );
}

// 조회 조건을 주소에서 읽어(useSearchParams) Suspense 로 감싼다
export default function Page() {
    return (
        <Suspense>
            <ExerciseIndex/>
        </Suspense>
    );
}
