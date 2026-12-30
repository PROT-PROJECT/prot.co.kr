'use client';

import {useId, useState} from "react";
import {useMutation, useQuery} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {PauseBox, PauseRow} from "@/components/app/PauseParts";
import {
    modalCancelButtonClassName,
    modalFieldLabelClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
} from "@/components/owner/ownerClassNames";
import ownerMembershipPausesApi from "@/lib/api/owner/ownerMembershipPausesApi";
import {addDays, countDays, daysLabel, countLabel, getMaxDays, kindLabel, shortDate, todayText} from "@/lib/util/pause";

const pausesQueryKey = ['owner', 'membership-pauses'];

const cancelClassName = `${modalCancelButtonClassName} !w-auto px-[16px]`;

function Modal({title, badge = null, description, footer, onClose, children}) {
    const titleId = useId();

    return (
        <CenterModal isOpen onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={modalPanelClassName}>
            <div className="flex flex-col gap-[14px] p-[24px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                <div>
                    <h2 id={titleId} className="font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]">
                        {title}
                        {badge && <span className="ml-[8px] inline-flex h-[24px] items-center rounded-[8px] bg-[var(--prot-color-brand-primary)] px-[10px] align-middle font-semibold text-[length:var(--prot-caption-fontsize)] text-[#FFFFFF]">{badge}</span>}
                    </h2>
                    <p className="text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{description}</p>
                </div>
                {children}
                <div className="mt-[6px] flex justify-end gap-[8px]">{footer}</div>
            </div>
        </CenterModal>
    );
}

function Limits({limits}) {
    const maxDays = getMaxDays(limits);

    return (
        <PauseBox title="동시 휴회 한도">
            {limits.map(limit => <PauseRow key={`${limit.kind}-${limit.id}`} label={limit.name} value={limit.is_allowed === 1 ? `${countLabel(limit)} / ${daysLabel(limit.remaining_days)} 남음` : '휴회 불가'} isAccent={limit.is_allowed !== 1 || limit.remaining_count === 0}/>)}
            <PauseRow label="한 번에 신청 가능" value={daysLabel(maxDays)} isAccent/>
        </PauseBox>
    );
}

function Preview({preview}) {
    return (
        <>
            {preview.tickets.length > 0 && <PauseBox title="만료일 변경 예정">
                {preview.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={ticket.name} value={`${shortDate(ticket.ended_on)} → ${shortDate(ticket.new_ended_on)}`}/>)}
            </PauseBox>}
            <PauseBox title={preview.cancellations.length > 0 ? `자동 취소될 PT 예약 ${preview.cancellations.length}건` : '취소할 PT 예약이 없습니다'}>
                {preview.cancellations.map(row => <PauseRow key={row.scheduled_started_at} label={`${shortDate(row.scheduled_started_at)} ${row.scheduled_started_at.slice(11, 16)}`} value={`${row.trainer_name} 트레이너`}/>)}
                <p>휴회 기간에는 센터 출입과 수업 이용이 제한됩니다.</p>
            </PauseBox>
        </>
    );
}

// 신청 확인 → 승인 또는 거절 사유
export function ReviewModal({pause, onClose, onDone}) {
    const [reason, setReason] = useState(null);
    const previewQuery = useQuery({
        queryKey: [...pausesQueryKey, pause.id],
        queryFn: async () => (await ownerMembershipPausesApi.show(pause.id)).data.data,
    });
    const preview = previewQuery.data;
    const finish = () => {
        onDone();
        onClose();
    };
    const approveMutation = useMutation({mutationFn: () => ownerMembershipPausesApi.approve(pause.id), onSuccess: finish});
    const rejectMutation = useMutation({mutationFn: () => ownerMembershipPausesApi.reject(pause.id, {reason: reason.trim()}), onSuccess: finish});
    const isBusy = approveMutation.isPending || rejectMutation.isPending;
    const period = `${shortDate(pause.started_on)} – ${shortDate(pause.ended_on)} · ${pause.days}일`;

    if (reason !== null) {
        return (
            <Modal
                title="휴회 신청 거절" description={`${pause.member_name} / ${period}`} onClose={onClose}
                footer={<>
                    <button type="button" onClick={() => setReason(null)} disabled={isBusy} className={cancelClassName}>돌아가기</button>
                    <button type="button" onClick={() => rejectMutation.mutate()} disabled={isBusy || reason.trim() === ''} className={modalSaveButtonClassName}>거절 사유 전송</button>
                </>}
            >
                {preview && <Limits limits={preview.limits}/>}
                <label className={modalFieldLabelClassName}>거절 사유 (필수)
                    <input type="text" autoFocus maxLength={200} value={reason} onChange={event => setReason(event.target.value)} className={`block px-[12px] ${modalInputClassName}`}/>
                </label>
                <PauseBox title="기존 만료일을 유지합니다">
                    <p>거절하면 이용권 기간과 PT 예약은 그대로예요.</p>
                </PauseBox>
            </Modal>
        );
    }

    return (
        <Modal
            title={`${pause.member_name} 회원의 휴회 신청`} badge="승인 대기" description={period} onClose={onClose}
            footer={<>
                <button type="button" onClick={() => setReason('')} disabled={isBusy} className={cancelClassName}>거절</button>
                <button type="button" onClick={() => approveMutation.mutate()} disabled={isBusy || !preview || preview.rejected_message !== null} className={modalSaveButtonClassName}>예약 확인 후 휴회 승인</button>
            </>}
        >
            {preview && <>
                {preview.rejected_message && <p role="alert" className="font-semibold text-[#E25241]">{preview.rejected_message}</p>}
                <Limits limits={preview.limits}/>
                <Preview preview={preview}/>
            </>}
        </Modal>
    );
}

// 직접 등록. 지난 날짜면 소급 등록이라 사유가 필요하고, 이용 기록이 있으면 보류한다
export function RegisterModal({centerUserId, memberName, onClose, onDone}) {
    const [startedOn, setStartedOn] = useState(todayText);
    const [endedOn, setEndedOn] = useState('');
    const [retroReason, setRetroReason] = useState('');
    const hasPeriod = endedOn !== '' && startedOn !== '' && startedOn <= endedOn;
    const isRetro = startedOn !== '' && startedOn < todayText();
    const params = {center_user_id: centerUserId, started_on: startedOn, ended_on: endedOn};

    const previewQuery = useQuery({
        queryKey: [...pausesQueryKey, 'preview', centerUserId, startedOn, endedOn],
        queryFn: async () => (await ownerMembershipPausesApi.preview(params)).data.data,
        // 날짜를 바꾸면 새 미리보기가 올 때까지 등록을 막는다 (확인하지 않은 PT 예약이 취소되지 않게)
        placeholderData: undefined,
        enabled: hasPeriod,
    });
    const preview = hasPeriod ? previewQuery.data : undefined;
    const isHeld = (preview?.used_records.length ?? 0) > 0;
    const storeMutation = useMutation({
        mutationFn: () => ownerMembershipPausesApi.store({...params, retro_reason: isRetro ? retroReason.trim() : null}),
        onSuccess: () => {
            onDone();
            onClose();
        },
    });
    const canSubmit = preview && preview.rejected_message === null && (!isRetro || retroReason.trim() !== '') && !storeMutation.isPending;

    return (
        <Modal
            title={isRetro ? '휴회 소급 등록' : '휴회 직접 등록'} description={isRetro ? `${memberName} · 대표만 과거 날짜로 등록할 수 있습니다.` : memberName} onClose={onClose}
            footer={<>
                <button type="button" onClick={onClose} className={cancelClassName}>{isHeld ? '닫기' : '취소'}</button>
                {isHeld
                    ? <button type="button" onClick={() => setEndedOn('')} className={modalSaveButtonClassName}>기간 다시 선택</button>
                    : <button type="button" onClick={() => storeMutation.mutate()} disabled={!canSubmit} className={modalSaveButtonClassName}>휴회 등록</button>}
            </>}
        >
            <div className="grid grid-cols-2 gap-[12px]">
                <label className={modalFieldLabelClassName}>시작일<input type="date" value={startedOn} onChange={event => setStartedOn(event.target.value)} className={`block px-[12px] ${modalInputClassName}`}/></label>
                <label className={modalFieldLabelClassName}>종료일<input type="date" min={startedOn} value={endedOn} onChange={event => setEndedOn(event.target.value)} className={`block px-[12px] ${modalInputClassName}`}/></label>
            </div>
            {isRetro && (
                <label className={modalFieldLabelClassName}>소급 등록 사유 (필수)
                    <input type="text" maxLength={200} value={retroReason} onChange={event => setRetroReason(event.target.value)} className={`block px-[12px] ${modalInputClassName}`}/>
                </label>
            )}
            {preview && isHeld && <>
                <PauseBox title="기간 내 이용 기록">
                    {preview.used_records.map(record => <PauseRow key={`${record.type}-${record.at}`} label={`${shortDate(record.at)} ${record.at.slice(11, 16)}`} value={record.type === 'LESSON' ? `${record.trainer_name} 트레이너 / PT 수강` : '센터 출석'}/>)}
                </PauseBox>
                <p role="alert" className="font-semibold text-[#E25241]">이용 기록이 있어 등록을 보류했습니다. 실제 이용일을 확인하고 기간을 조정해 주세요.</p>
            </>}
            {preview && !isHeld && <>
                {preview.rejected_message && <p role="alert" className="font-semibold text-[#E25241]">{preview.rejected_message}</p>}
                <PauseBox title={`${countDays(startedOn, endedOn)}일간 동시 휴회`}>
                    <PauseRow label="이용 재개일" value={shortDate(addDays(endedOn, 1))}/>
                </PauseBox>
                <Preview preview={preview}/>
            </>}
        </Modal>
    );
}

export function HistoryModal({pause, onClose}) {
    const isReleased = pause.is_released === 1;
    const isRejected = pause.status === 'REJECTED';
    const heading = isRejected ? '신청 거절' : isReleased ? `조기 해제 / ${shortDate(pause.released_on)}` : pause.ended_on < todayText() ? '자동 종료' : '휴회';

    return (
        <Modal title="휴회 이력" description={pause.member_name} onClose={onClose} footer={<button type="button" onClick={onClose} className={`${modalSaveButtonClassName} !w-full`}>확인</button>}>
            <PauseBox title={heading}>
                <PauseRow label="휴회 기간" value={pause.days > 0 ? `${shortDate(pause.started_on)} – ${shortDate(pause.ended_on)} · ${pause.days}일` : '시작한 날 해제'}/>
                {isReleased && <PauseRow label="반환 일수" value={`${pause.returned_days}일`}/>}
                {pause.retro_reason && <PauseRow label="소급 사유" value={pause.retro_reason}/>}
                {pause.reject_reason && <PauseRow label="거절 사유" value={pause.reject_reason}/>}
                {pause.tickets.map(ticket => <PauseRow key={`${ticket.kind}-${ticket.id}`} label={`${kindLabel(ticket.kind)} 만료일`} value={`${shortDate(ticket.ended_on)} → ${shortDate(ticket.new_ended_on)}`}/>)}
            </PauseBox>
            {isReleased && (
                <PauseBox title="이용이 재개됐습니다">
                    <p>취소된 수업은 자동 복원되지 않아 다시 예약해야 합니다.</p>
                </PauseBox>
            )}
        </Modal>
    );
}
