'use client';

import {Suspense} from "react";
import AdminIndex, {AdminCellText} from "@/components/admin/AdminIndex";
import {tableMainTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {BodyPart, FormatBodyPart} from "@/enums/types";
import {ADMIN_SEARCH_WORD_MAX_LENGTH, EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {toSelectOptions} from "@/lib/util/utils";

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

export default function Page() {
    return (
        <Suspense>
            <ExerciseIndex/>
        </Suspense>
    );
}
