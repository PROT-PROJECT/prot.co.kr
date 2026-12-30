'use client';

import {useEffect, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import FlowScreen, {FlowRow, FlowSection, StateModal, flowAccentClassName, flowBoxClassName, flowPrimaryClassName, flowSecondaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import Skeleton from "@/components/app/Skeleton";
import PtHealthConsentDocument from "@/components/user/PtHealthConsentDocument";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import ptHealthApi from "@/lib/api/ptHealthApi";
import useGoBack from "@/hooks/useGoBack";
import {pushOverlayClose} from "@/lib/util/overlayStack";
import {PT_HEALTH_FIELDS} from "@/lib/util/ptHealth";

// PT 건강정보 동의와 담당자 변경 인계 (법적문서 S09, S10).
// Figma 'PT 계약 / 건강정보 처리 선택 동의', 'PT 이용권 / 건강정보 동의 관리', '건강정보 / 동의 철회 완료' (2186:48711). 인계 화면은 시안이 없어 같은 틀에 S10 을 넣는다
// 시안의 동의일은 이 API 에 없어 두지 않는다
const statusLabels = {NONE: '동의하지 않음', AGREED: '동의함', HANDOVER: '담당자가 바뀌어 인계 동의가 필요해요'};
const retention = '동의 철회, 계약 종료, 목적 달성 중 가장 빠른 때까지';

function Record({item}) {
    const fields = item.record ? PT_HEALTH_FIELDS.filter(([key]) => item.record[key]) : [];
    if (fields.length === 0) return null;

    return (
        <FlowSection title="기록된 주의사항">
            {fields.map(([key, label]) => (
                <div key={key} className="py-[3px]">
                    <p className={flowSubClassName}>{label}</p>
                    <p className="whitespace-pre-line wrap-anywhere font-bold">{item.record[key]}</p>
                </div>
            ))}
        </FlowSection>
    );
}

function Detail({item, onBack, onAsk, onShowDocument}) {
    const documentLink = <button type="button" aria-haspopup="dialog" onClick={onShowDocument} className={flowAccentClassName}>건강정보 처리 동의서 보기</button>;
    const agree = () => onAsk({item, isAgreed: true});
    const withdraw = () => onAsk({item, isAgreed: false});
    const goBack = useGoBack('/mypage');
    const screen = {title: 'PT 건강정보', fallbackHref: '/mypage', onBack};

    if (item.status === 'AGREED') {
        return (
            <FlowScreen {...screen} title="내 약관·동의 관리" badge="선택 동의 중" heading="건강정보 처리 동의" description="수업을 계약한 담당 트레이너만 볼 수 있어요."
                        footer={<button type="button" onClick={withdraw} className={flowPrimaryClassName}>건강정보 처리 동의 철회</button>}>
                <FlowSection title="계약 정보">
                    <FlowRow label="헬스장" value={item.center_name}/>
                    <FlowRow label="이용권" value={item.name}/>
                    <FlowRow label="담당자" value={`${item.trainer_name} 트레이너`}/>
                    <FlowRow label="처리 범위" value={documentLink}/>
                </FlowSection>
                <Record item={item}/>
                <FlowSection title="철회하면">
                    <p className="break-keep">담당 트레이너는 이전 내용을 볼 수 없고 새로 입력할 수도 없어요. 기록은 삭제하며 되돌릴 수 없어요. 계약과 수업은 유지돼요.</p>
                </FlowSection>
            </FlowScreen>
        );
    }

    if (item.status === 'HANDOVER') {
        const fieldLabels = PT_HEALTH_FIELDS.filter(([key]) => item.record?.[key]).map(([, label]) => label);

        return (
            <FlowScreen {...screen} badge="인계 동의 필요" heading="새 담당자에게 인계할까요?" description="담당 트레이너가 바뀌었어요. 동의하기 전에는 새 담당자가 볼 수 없어요."
                        footer={<>
                            <button type="button" onClick={withdraw} className={flowSecondaryClassName}>인계하지 않고 삭제</button>
                            {item.trainer_name && <button type="button" onClick={agree} className={flowPrimaryClassName}>동의하고 인계</button>}
                        </>}>
                <FlowSection title={item.name}>
                    <FlowRow label="헬스장" value={item.center_name}/>
                    <FlowRow label="새로 열람할 담당자" value={item.trainer_name ? `${item.trainer_name} 트레이너` : '없음'}/>
                    <FlowRow label="인계 목적" value="운동 동작과 강도를 안전하게 조절"/>
                    {fieldLabels.length > 0 && <FlowRow label="인계할 항목" value={fieldLabels.join(', ')}/>}
                    <FlowRow label="이용 기간" value={retention}/>
                </FlowSection>
                <Record item={item}/>
                <div className={flowBoxClassName}>
                    <p className="break-keep">이전 담당자는 더 이상 볼 수 없어요. 동의하지 않으면 기존 기록을 삭제해요. 수업과 잔여 횟수에는 영향이 없어요.</p>
                    {documentLink}
                </div>
            </FlowScreen>
        );
    }

    return (
        <FlowScreen {...screen} badge="선택 사항" heading="건강정보 처리 동의" description="동의하지 않아도 PT 계약, 수업, 예약에 불이익이 없어요."
                    footer={item.trainer_name && <>
                        <button type="button" onClick={onBack ?? goBack} className={flowSecondaryClassName}>동의하지 않고 계속</button>
                        <button type="button" onClick={agree} className={flowPrimaryClassName}>동의하고 계속</button>
                    </>}>
            <FlowSection title={item.name}>
                <FlowRow label="처리 주체" value={item.center_name}/>
                <FlowRow label="열람 대상" value={item.trainer_name ? `담당 ${item.trainer_name} 트레이너만` : '담당 트레이너만'}/>
                <FlowRow label="목적" value="PT 운동 지도"/>
                <FlowRow label="항목" value="통증·부상 부위, 피할 동작, 강도 제한과 주의사항"/>
                <FlowRow label="보유 기간" value={retention}/>
            </FlowSection>
            <FlowSection title="선택해서 동의해요">
                <p className="break-keep">동의한 경우에만 담당 트레이너가 전용 화면에 기록해요. 마이에서 언제든 철회할 수 있어요. 질환명, 임신 여부, 약 이름, 진단서는 알려주지 마세요.</p>
                {documentLink}
            </FlowSection>
            {!item.trainer_name && <p className={flowSubClassName}>담당 트레이너가 정해지면 동의할 수 있어요.</p>}
        </FlowScreen>
    );
}

export default function HealthConsentScreen() {
    const queryClient = useQueryClient();
    // {item, isAgreed}: 확인 중인 선택
    const [asking, setAsking] = useState(null);
    const [selectedId, setSelectedId] = useState(null);
    const [isWithdrawn, setIsWithdrawn] = useState(false);
    const [documentItem, setDocumentItem] = useState(null);
    const {data: items, isPending, isError} = useQuery({
        queryKey: ['health-consents'],
        queryFn: () => ptHealthApi.consents().then(response => response.data.data),
        gcTime: 0,
    });
    const {mutate, isPending: isSaving} = useMutation({
        mutationFn: ({item, isAgreed}) => ptHealthApi.answer(item.pt_ticket_id, isAgreed),
        onSuccess: (response, {isAgreed}) => setIsWithdrawn(!isAgreed),
        onSettled: () => {
            setAsking(null);
            return queryClient.invalidateQueries({queryKey: ['health-consents']});
        },
    });

    // 이용권이 여러 개면 고른 이용권은 같은 주소의 안쪽 화면이라 안드로이드 뒤로가기는 목록으로 돌린다
    useEffect(() => {
        if (selectedId === null) return;
        return pushOverlayClose(() => setSelectedId(null));
    }, [selectedId]);

    const isSingle = items?.length === 1;
    const selected = isSingle ? items[0] : items?.find(item => item.pt_ticket_id === selectedId);
    const isHandover = asking?.item.status === 'HANDOVER';

    return (
        <>
            {selected ? (
                <Detail item={selected} onBack={isSingle ? null : () => setSelectedId(null)} onAsk={setAsking} onShowDocument={() => setDocumentItem(selected)}/>
            ) : (
                <FlowScreen title="PT 건강정보" fallbackHref="/mypage">
                    {isPending && <div aria-busy="true"><Skeleton className="h-[72px] w-full rounded-[18px]"/></div>}
                    {isError && <p className={flowSubClassName}>불러오지 못했어요. 잠시 뒤 다시 들어와 주세요.</p>}
                    {items?.length === 0 && <p className={flowSubClassName}>이용 중인 PT 이용권이 없어요.</p>}
                    {items?.map(item => (
                        <button key={item.pt_ticket_id} type="button" onClick={() => setSelectedId(item.pt_ticket_id)} className={`${flowBoxClassName} cursor-pointer text-left`}>
                            <span className="flex justify-between gap-[12px] font-bold"><span className="min-w-0 wrap-anywhere">{item.center_name} · {item.name}</span><span aria-hidden>›</span></span>
                            <span className={`mt-[4px] block ${flowSubClassName}`}>담당 {item.trainer_name ?? '없음'} · {statusLabels[item.status]}</span>
                        </button>
                    ))}
                </FlowScreen>
            )}

            <ConfirmModal
                isOpen={asking !== null}
                onClose={() => setAsking(null)}
                title={asking?.isAgreed ? (isHandover ? '새 담당자에게 인계할까요?' : '건강정보 수집·이용에 동의할까요?') : '동의를 철회하고 기록을 삭제할까요?'}
                description={asking === null || !asking.isAgreed
                    ? '삭제한 기록은 되돌릴 수 없어요.'
                    : isHandover
                        ? `[선택] ${asking.item.trainer_name} 트레이너가 이 계약에서 기존 건강정보를 이어서 이용하는 데 동의합니다.`
                        : `[선택] ${asking.item.center_name}의 ${asking.item.trainer_name} 트레이너가 통증·부상 부위, 피할 동작, 강도 제한과 주의사항을 PT 운동 지도에만 이용해요. 동의 철회, 계약 종료, 목적 달성 중 가장 빠른 때에 삭제해요.`}
                confirmLabel={asking?.isAgreed ? '동의하기' : '삭제하기'}
                onConfirm={() => mutate(asking)}
                isConfirmDisabled={isSaving}
                cancelLabel="닫기"
                onCancel={() => setAsking(null)}
                isPlain
            />

            <StateModal isOpen={isWithdrawn} onClose={() => setIsWithdrawn(false)} title="선택 동의를 철회했어요" confirmLabel="확인" onConfirm={() => setIsWithdrawn(false)}>
                이 계약의 건강정보를 더 이상 열람할 수 없어요.<br/>이용권과 예약한 수업은 그대로 유지돼요.
            </StateModal>

            {documentItem && (
                <PolicyOverlay label="PT 건강정보 처리 동의서" onClose={() => setDocumentItem(null)}>
                    <PtHealthConsentDocument item={documentItem} onClose={() => setDocumentItem(null)}/>
                </PolicyOverlay>
            )}
        </>
    );
}
