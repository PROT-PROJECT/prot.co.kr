'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import BackButton from "@/components/app/BackButton";
import ConfirmModal from "@/components/app/ConfirmModal";
import Skeleton from "@/components/app/Skeleton";
import ptHealthApi from "@/lib/api/ptHealthApi";
import {PT_HEALTH_FIELDS} from "@/lib/util/ptHealth";

// PT 건강정보 동의와 담당자 변경 인계 (법적문서 S09, S10). 피그마 시안이 없어 알림 설정 화면 모양을 따른다. 시안이 나오면 바꾼다
const secondaryClassName = 'font-normal break-keep text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const primaryClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const cardClassName = 'mx-[20px] mt-[14px] rounded-[24px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[17px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';
const buttonClassName = `mt-[12px] mr-[8px] cursor-pointer rounded-full border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[16px] py-[8px] font-semibold text-[length:var(--prot-bodysmall-fontsize)] dark:border-[var(--prot-dark-surface-selected)] ${primaryClassName}`;

export default function HealthConsentScreen() {
    const queryClient = useQueryClient();
    // {item, isAgreed}: 확인 중인 선택
    const [asking, setAsking] = useState(null);
    const {data: items, isPending, isError} = useQuery({
        queryKey: ['health-consents'],
        queryFn: () => ptHealthApi.consents().then(response => response.data.data),
        gcTime: 0,
    });
    const {mutate, isPending: isSaving} = useMutation({
        mutationFn: ({item, isAgreed}) => ptHealthApi.answer(item.pt_ticket_id, isAgreed),
        onSettled: () => {
            setAsking(null);
            return queryClient.invalidateQueries({queryKey: ['health-consents']});
        },
    });

    const isHandover = asking?.item.status === 'HANDOVER';

    return (
        <div className="pb-[40px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref="/mypage" className="mt-[2.87px]"/>
                <h1 className={`font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryClassName}`}>PT 건강정보</h1>
            </header>

            <main>
                <p className={`mx-[24px] mt-[18px] ${secondaryClassName}`}>선택 사항이에요. 동의하지 않아도 PT 계약, 수업, 예약에 불이익이 없어요. 동의하면 담당 트레이너만 전용 화면에 운동 주의사항을 기록해요. 질환명, 임신 여부, 약 이름, 진단서는 알려주지 마세요.</p>
                {isPending && <div aria-busy="true" className={cardClassName}><Skeleton className="h-[40px] w-full rounded-[4px]"/></div>}
                {isError && <p className={`mx-[24px] mt-[14px] ${secondaryClassName}`}>불러오지 못했어요. 잠시 뒤 다시 들어와 주세요.</p>}
                {items?.length === 0 && <p className={`mx-[24px] mt-[14px] ${secondaryClassName}`}>이용 중인 PT 이용권이 없어요.</p>}
                {items?.map(item => (
                    <section key={item.pt_ticket_id} className={cardClassName}>
                        <h2 className={`font-semibold wrap-anywhere text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryClassName}`}>{item.center_name} · {item.name}</h2>
                        <p className={secondaryClassName}>담당 {item.trainer_name ?? '없음'} · {{NONE: '동의하지 않음', AGREED: '동의함', HANDOVER: '담당자가 바뀌어 인계 동의가 필요해요'}[item.status]}</p>
                        {item.record && PT_HEALTH_FIELDS.map(([key, label]) => item.record[key] && (
                            <p key={key} className={`mt-[6px] wrap-anywhere ${secondaryClassName}`}>{label}: {item.record[key]}</p>
                        ))}
                        {item.status !== 'AGREED' && item.trainer_name && <button type="button" onClick={() => setAsking({item, isAgreed: true})} className={buttonClassName}>{item.status === 'HANDOVER' ? '새 담당자에게 인계' : '동의하기'}</button>}
                        {item.status !== 'NONE' && <button type="button" onClick={() => setAsking({item, isAgreed: false})} className={buttonClassName}>{item.status === 'HANDOVER' ? '인계하지 않고 삭제' : '철회하고 삭제'}</button>}
                    </section>
                ))}
            </main>

            <ConfirmModal
                isOpen={asking !== null}
                onClose={() => setAsking(null)}
                title={asking?.isAgreed ? (isHandover ? '새 담당자에게 인계할까요?' : '건강정보 수집·이용에 동의할까요?') : '동의를 철회하고 기록을 삭제할까요?'}
                description={asking === null || !asking.isAgreed
                    ? '삭제한 기록은 되돌릴 수 없어요.'
                    : isHandover
                        ? `${asking.item.trainer_name} 트레이너가 이 계약에서 기존 건강정보를 이어서 이용해요. 이전 담당자는 더 이상 볼 수 없어요.`
                        : `[선택] ${asking.item.center_name}의 ${asking.item.trainer_name} 트레이너가 통증·부상 부위, 피할 동작, 강도 제한과 주의사항을 PT 운동 지도에만 이용해요. 동의 철회, 계약 종료, 목적 달성 중 가장 빠른 때에 삭제해요.`}
                confirmLabel={asking?.isAgreed ? '동의하기' : '삭제하기'}
                onConfirm={() => mutate(asking)}
                isConfirmDisabled={isSaving}
                cancelLabel="닫기"
                onCancel={() => setAsking(null)}
            />
        </div>
    );
}
