'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import ThemeImg from "@/components/ThemeImg";
import {
    bodySmallClassName,
    captionClassName,
    nextButtonClassName,
    cardClassName,
    inputSheetCancelButtonClassName,
    inputSheetDescriptionClassName,
    inputSheetPanelClassName,
    inputSheetSubmitButtonClassName,
    inputSheetTitleClassName,
    primaryTextClassName,
    secondaryTextClassName,
    textareaBorderClassName,
    textareaFieldClassName,
} from "@/components/trainer/trainerClassNames";
import useAuth from "@/hooks/useAuth";
import ptHealthApi from "@/lib/api/ptHealthApi";
import {PT_HEALTH_FIELDS} from "@/lib/util/ptHealth";

// 회원이 동의한 PT 건강정보 (법적문서 S09). 지정 트레이너에게만 서버가 내려준다
// 회원 상세 코칭 메모 옆 링크(Figma 1:11899)가 바텀시트를 연다. 동의함(2186:56784), 미동의(2186:56850)
// 시안은 입력칸이 하나지만 서버와 동의서가 세 항목이라 셋을 둔다. 서버는 동의한 기록만 내려줘서 철회(2186:56912)는 미동의와 가르지 못한다
// 화면을 벗어나면 캐시에 남기지 않는다
const toDraft = (record) => Object.fromEntries(PT_HEALTH_FIELDS.map(([key]) => [key, record[key] ?? '']));

function SheetHeader({titleId, subtitle, onClose, isDisabled}) {
    return (
        <div className="flex w-full flex-col gap-[6px]">
            <div className="flex items-center justify-between gap-[12px]">
                <h2 id={titleId} className={inputSheetTitleClassName}>운동 시 주의사항</h2>
                <button type="button" onClick={onClose} disabled={isDisabled} aria-label="닫기" className="relative block size-[21.994px] flex-none cursor-pointer touch-target disabled:cursor-default">
                    <ThemeImg className="size-[21.994px] max-w-none" src="/images/trainer-common/icon_close.svg" darkSrc="/images/trainer-common/icon_close_dark.svg" width={22} height={22} alt=""/>
                </button>
            </div>
            <p className={`wrap-anywhere ${inputSheetDescriptionClassName}`}>{subtitle}</p>
        </div>
    );
}

function ConsentCard({label, description}) {
    return (
        <div className={`w-full flex-none ${cardClassName} p-[14px]`}>
            <p className={`flex justify-between gap-[12px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}><span>건강정보 처리</span><span>{label}</span></p>
            <p className={`mt-[4px] break-keep ${captionClassName} ${secondaryTextClassName}`}>{description}</p>
        </div>
    );
}

function NoConsentSheet({isOpen, onClose, memberName}) {
    const titleId = useId();

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={inputSheetPanelClassName}>
            <SheetHandle onClose={onClose} className="top-[2px]"/>
            <SheetHeader titleId={titleId} subtitle={`${memberName} 회원`} onClose={onClose}/>
            {/* 서버는 미동의, 철회, 끝난 계약을 가르지 않아 셋 모두에 맞는 문구를 쓴다 */}
            <ConsentCard label="동의 기록 없음" description="이용 중인 PT 계약에서 회원이 동의해야 주의사항을 남길 수 있어요."/>
            <label className={`block w-full font-medium ${captionClassName} ${secondaryTextClassName}`}>
                운동 시 주의사항
                <textarea disabled value="" readOnly placeholder="입력할 수 없어요." className={`mt-[4px] ${textareaFieldClassName} ${textareaBorderClassName}`}/>
            </label>
            <p className={`w-full break-keep ${inputSheetDescriptionClassName}`}>동의하지 않아도 계약과 수업은 계속돼요.</p>
            <div className="flex w-full flex-none">
                <button type="button" onClick={onClose} className={nextButtonClassName}>회원 상세로 돌아가기</button>
            </div>
        </BottomSheet>
    );
}

// records 가 둘 이상이면(이용권마다 하나) 고르는 칸을 둔다
function HealthRecordSheet({isOpen, onClose, centerUserId, memberName, records}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    const {user: me} = useAuth('trainer');
    const [ticketId, setTicketId] = useState(records[0].pt_ticket_id);
    const record = records.find(row => row.pt_ticket_id === ticketId) ?? records[0];
    const [draft, setDraft] = useState(() => toDraft(record));

    // 열거나 이용권을 바꿀 때 지금 기록으로 다시 채운다. 연 동안 다시 받아도 쓰던 글은 그대로 둔다
    const openKey = `${isOpen} ${record.pt_ticket_id}`;
    const [filledKey, setFilledKey] = useState(openKey);
    if (openKey !== filledKey) {
        setFilledKey(openKey);
        if (isOpen) setDraft(toDraft(record));
    }

    const {mutate, isPending} = useMutation({
        mutationFn: () => ptHealthApi.save(record.pt_ticket_id, draft),
        onSuccess: onClose,
        // 거절되면(동의 철회, 담당 변경) 목록을 다시 받아 볼 수 없게 된 기록을 없앤다
        onSettled: () => queryClient.invalidateQueries({queryKey: ['trainer', 'health-records', centerUserId]}),
    });
    const isChanged = PT_HEALTH_FIELDS.some(([key]) => draft[key].trim() !== (record[key] ?? ''));
    const close = () => {
        if (!isPending) onClose();
    };

    return (
        <BottomSheet isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={inputSheetPanelClassName}>
            <SheetHandle onClose={close} className="top-[2px]"/>

            <SheetHeader titleId={titleId} subtitle={[`${memberName} 회원`, record.name, me && `담당 ${me.name}`].filter(Boolean).join(' · ')} onClose={close} isDisabled={isPending}/>

            {records.length > 1 && (
                <select aria-label="이용권" value={record.pt_ticket_id} onChange={event => setTicketId(Number(event.target.value))} disabled={isPending || isChanged} className={`w-full flex-none ${textareaFieldClassName} ${textareaBorderClassName}`}>
                    {records.map(row => <option key={row.pt_ticket_id} value={row.pt_ticket_id}>{row.name}</option>)}
                </select>
            )}

            <ConsentCard label="동의함" description="이 계약에 지정된 담당 트레이너만 볼 수 있어요."/>

            <div className="flex w-full flex-col gap-[10px]">
                {PT_HEALTH_FIELDS.map(([key, label]) => (
                    <label key={key} className={`block font-medium ${captionClassName} ${secondaryTextClassName}`}>
                        {label} (선택)
                        <textarea value={draft[key]} maxLength={200} autoComplete="off" onChange={event => setDraft({...draft, [key]: event.target.value})} className={`mt-[4px] select-text ${textareaFieldClassName} ${textareaBorderClassName}`}/>
                    </label>
                ))}
            </div>

            <p className={`w-full break-keep ${inputSheetDescriptionClassName}`}>운동에 필요한 주의사항만 기록해 주세요. 질환명, 임신 여부, 약 이름, 진단 결과는 적지 마세요. 이 내용은 코칭 메모나 일지에 포함되지 않으니 옮겨 적지 마세요.</p>

            <div className="flex w-full flex-none gap-[8px]">
                <button type="button" onClick={close} disabled={isPending} className={inputSheetCancelButtonClassName}>취소</button>
                <button type="button" onClick={() => mutate()} disabled={!isChanged || isPending} className={inputSheetSubmitButtonClassName}>저장하기</button>
            </div>
        </BottomSheet>
    );
}

export default function HealthRecordLink({centerUserId, memberName}) {
    const [isOpen, setIsOpen] = useState(false);
    const {data: records, isFetching, refetch} = useQuery({
        queryKey: ['trainer', 'health-records', centerUserId],
        queryFn: () => ptHealthApi.records(centerUserId).then(response => response.data.data),
        gcTime: 0,
    });
    const sheetProps = {isOpen, onClose: () => setIsOpen(false), memberName};
    // 그사이 회원이 동의하거나 철회했을 수 있어 열 때 다시 받는다. 받지 못하면 열지 않는다 (실패 문구는 axiosInstance 가 띄운다)
    const open = async () => {
        const {isSuccess} = await refetch();
        if (isSuccess) setIsOpen(true);
    };

    return (
        <>
            <button type="button" aria-haspopup="dialog" disabled={isFetching} onClick={open} className={`relative flex-none cursor-pointer pr-[10px] font-bold whitespace-nowrap touch-target disabled:cursor-default disabled:opacity-40 text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)] ${bodySmallClassName}`}>운동 시 주의사항 ›</button>
            {records?.length === 0 && <NoConsentSheet {...sheetProps}/>}
            {records?.length > 0 && <HealthRecordSheet {...sheetProps} centerUserId={centerUserId} records={records}/>}
        </>
    );
}
