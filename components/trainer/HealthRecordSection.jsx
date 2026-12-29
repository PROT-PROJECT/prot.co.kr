'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import ThemeImg from "@/components/ThemeImg";
import {
    bodySmallClassName,
    captionClassName,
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
import ptHealthApi from "@/lib/api/ptHealthApi";
import {PT_HEALTH_FIELDS} from "@/lib/util/ptHealth";

// 회원이 동의한 PT 건강정보 (법적문서 S09). 지정 트레이너에게만 서버가 내려준다. 동의한 이용권이 없으면 그리지 않는다
// Figma '운동 주의사항 / 동의 확인 후 입력' 바텀시트 (트레이너 2186:56461). 시안은 입력칸이 하나지만 서버와 동의서가 세 항목이라 셋을 둔다
// 시안의 미동의, 철회 상태는 서버가 동의한 기록만 내려줘서 두지 않는다. 화면을 벗어나면 캐시에 남기지 않는다
const toDraft = (record) => Object.fromEntries(PT_HEALTH_FIELDS.map(([key]) => [key, record[key] ?? '']));

function HealthRecordSheet({isOpen, onClose, centerUserId, memberName, record}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    const [draft, setDraft] = useState(() => toDraft(record));

    // 열 때마다 지금 기록으로 다시 채운다. 연 동안 다시 받아도 쓰던 글은 그대로 둔다
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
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

            <div className="flex w-full flex-col gap-[6px]">
                <div className="flex items-center justify-between gap-[12px]">
                    <h2 id={titleId} className={inputSheetTitleClassName}>운동 시 주의사항</h2>
                    <button type="button" onClick={close} disabled={isPending} aria-label="닫기" className="relative block size-[21.994px] flex-none cursor-pointer touch-target disabled:cursor-default">
                        <ThemeImg className="size-[21.994px] max-w-none" src="/images/trainer-common/icon_close.svg" darkSrc="/images/trainer-common/icon_close_dark.svg" width={22} height={22} alt=""/>
                    </button>
                </div>
                <p className={`wrap-anywhere ${inputSheetDescriptionClassName}`}>{memberName} 회원 · {record.name}</p>
            </div>

            <div className={`w-full flex-none ${cardClassName} p-[14px]`}>
                <p className={`flex justify-between gap-[12px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}><span>건강정보 처리</span><span>동의함</span></p>
                <p className={`mt-[4px] break-keep ${captionClassName} ${secondaryTextClassName}`}>이 계약에 지정된 담당 트레이너만 볼 수 있어요.</p>
            </div>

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

export default function HealthRecordSection({centerUserId, memberName}) {
    const [openedId, setOpenedId] = useState(null);
    const {data: records} = useQuery({
        queryKey: ['trainer', 'health-records', centerUserId],
        queryFn: () => ptHealthApi.records(centerUserId).then(response => response.data.data),
        gcTime: 0,
    });

    if (!records?.length) return null;

    return (
        <section className="mt-[25px]">
            <h2 className={`pl-[10px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>운동 시 주의사항</h2>
            {records.map(record => (
                <div key={record.pt_ticket_id} className={`mt-[7px] ${cardClassName} p-[14px]`}>
                    <p className={`font-semibold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{record.name}</p>
                    {PT_HEALTH_FIELDS.filter(([key]) => record[key]).map(([key, label]) => (
                        <div key={key} className="mt-[8px]">
                            <p className={`${captionClassName} ${secondaryTextClassName}`}>{label}</p>
                            <p className={`whitespace-pre-line wrap-anywhere select-text ${bodySmallClassName} ${primaryTextClassName}`}>{record[key]}</p>
                        </div>
                    ))}
                    <div className="mt-[8px] flex items-center justify-between gap-[12px]">
                        <p className={`${captionClassName} ${secondaryTextClassName}`}>회원이 동의한 건강정보</p>
                        <button type="button" aria-haspopup="dialog" onClick={() => setOpenedId(record.pt_ticket_id)} className={`relative flex-none cursor-pointer font-medium touch-target ${captionClassName} ${secondaryTextClassName}`}>수정하기</button>
                    </div>
                    <HealthRecordSheet isOpen={openedId === record.pt_ticket_id} onClose={() => setOpenedId(null)} centerUserId={centerUserId} memberName={memberName} record={record}/>
                </div>
            ))}
        </section>
    );
}
