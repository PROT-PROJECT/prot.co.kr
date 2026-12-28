'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {bodySmallClassName, captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import ptHealthApi from "@/lib/api/ptHealthApi";
import {PT_HEALTH_FIELDS} from "@/lib/util/ptHealth";

// 회원이 동의한 PT 건강정보 (법적문서 S09). 지정 트레이너에게만 서버가 내려준다. 동의한 이용권이 없으면 그리지 않는다
// 피그마 시안이 없어 코칭 메모 카드 모양을 따른다. 화면을 벗어나면 캐시에 남기지 않는다
function HealthRecordCard({centerUserId, record}) {
    const queryClient = useQueryClient();
    const [draft, setDraft] = useState(() => Object.fromEntries(PT_HEALTH_FIELDS.map(([key]) => [key, record[key] ?? ''])));
    const {mutate, isPending} = useMutation({
        mutationFn: () => ptHealthApi.save(record.pt_ticket_id, draft),
        onSettled: () => queryClient.invalidateQueries({queryKey: ['trainer', 'health-records', centerUserId]}),
    });
    const isChanged = PT_HEALTH_FIELDS.some(([key]) => draft[key].trim() !== (record[key] ?? ''));

    return (
        <div className={`mt-[8px] ${cardClassName} p-[16px]`}>
            <p className={`font-semibold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{record.name}</p>
            {PT_HEALTH_FIELDS.map(([key, label]) => (
                <label key={key} className={`mt-[10px] block font-medium ${captionClassName} ${secondaryTextClassName}`}>
                    {label}
                    <textarea value={draft[key]} maxLength={200} rows={2} autoComplete="off" onChange={event => setDraft({...draft, [key]: event.target.value})} className={`mt-[4px] w-full resize-none rounded-[8px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-transparent p-[8px] dark:border-[var(--prot-dark-border-default)] ${bodySmallClassName} ${primaryTextClassName}`}/>
                </label>
            ))}
            <button type="button" onClick={() => mutate()} disabled={!isChanged || isPending} className={`mt-[8px] cursor-pointer font-semibold disabled:cursor-default disabled:opacity-40 ${bodySmallClassName} ${primaryTextClassName}`}>저장하기</button>
        </div>
    );
}

export default function HealthRecordSection({centerUserId}) {
    const {data: records} = useQuery({
        queryKey: ['trainer', 'health-records', centerUserId],
        queryFn: () => ptHealthApi.records(centerUserId).then(response => response.data.data),
        gcTime: 0,
    });

    if (!records?.length) return null;

    return (
        <section className="mt-[25px]">
            <h2 className={`pl-[10px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>운동 주의사항 (회원 동의)</h2>
            <p className={`mt-[4px] px-[10px] break-keep ${captionClassName} ${secondaryTextClassName}`}>질환명, 임신 여부, 약 이름, 진단 결과는 적지 마세요. 메모·채팅·수업일지에 옮기지 마세요.</p>
            {records.map(record => <HealthRecordCard key={record.pt_ticket_id} centerUserId={centerUserId} record={record}/>)}
        </section>
    );
}
