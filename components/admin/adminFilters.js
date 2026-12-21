export const adminCenterFilter = {key: 'center_id', label: '센터', allLabel: '센터 전체', optionsUrl: '/api/admin/centers', getOptionLabel: center => center.name};

export const adminTrainerFilter = {key: 'trainer_id', label: '트레이너', allLabel: '트레이너 전체', optionsUrl: '/api/admin/trainers', getOptionLabel: trainer => trainer.name};

export const adminAssigneeFilter = {key: 'assignee', label: '담당자', allLabel: '담당자 전체', options: [{value: 'me', label: '내 담당'}, {value: 'unassigned', label: '배정 전'}]};

export const adminVisibleTabs = {key: 'is_visible', label: '노출 여부', items: [{value: '', label: '전체'}, {value: '1', label: '노출'}, {value: '0', label: '숨김'}]};
