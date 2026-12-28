'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {NotificationSettingCard, NotificationSettingRow} from "@/components/app/NotificationSettingList";
import marketingCentersApi from "@/lib/api/marketingCentersApi";
import {addHyphen} from "@/lib/util/utils";

// 지점별 광고 수신 (법적문서 S11). 피그마 시안이 없어 알림 설정 카드 모양을 따른다. 시안이 나오면 바꾼다
// 켤 때 이용 동의와 수신 동의를 둘 다 고르게 한다. 연결한 지점이 없거나 서버에 아직 없으면 아무것도 그리지 않는다
const sources = {
    user: {prefix: '/api', queryKey: ['marketing-centers']},
    trainer: {prefix: '/api/trainer', queryKey: ['trainer', 'marketing-centers']},
};

const captionClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function MarketingCenterList({variant}) {
    const source = sources[variant];
    const queryClient = useQueryClient();
    const [asking, setAsking] = useState(null);
    const [checks, setChecks] = useState([false, false]);

    const {data: centers} = useQuery({
        queryKey: source.queryKey,
        queryFn: () => marketingCentersApi.index(source.prefix).then(response => response.data.data),
    });

    const {mutate, isPending} = useMutation({
        mutationFn: ({centerId, isEnabled}) => marketingCentersApi.update(source.prefix, centerId, isEnabled).then(response => response.data.data),
        onSuccess: (changed) => queryClient.setQueryData(source.queryKey, changed),
        onSettled: () => setAsking(null),
    });

    if (!centers?.length) return null;

    const toggle = (center) => {
        if (center.is_enabled === 1) return mutate({centerId: center.center_id, isEnabled: false});
        setChecks([false, false]);
        setAsking(center);
    };

    const agreements = asking === null ? [] : [
        `[선택] ${asking.center_name}의 혜택 안내를 위해 위 개인정보를 이용하는 데 동의합니다.`,
        `[선택] ${asking.center_name}의 광고성 앱 푸시를 받겠습니다.`,
    ];

    return (
        <section className="mt-[24px]">
            <h2 className="mx-[24px] font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">헬스장 광고</h2>
            <NotificationSettingCard>
                {centers.map(center => (
                    <NotificationSettingRow key={center.center_id} label={center.center_name} isEnabled={center.is_enabled === 1} disabled={isPending} onToggle={() => toggle(center)}/>
                ))}
            </NotificationSettingCard>

            <ConfirmModal
                isOpen={asking !== null}
                onClose={() => setAsking(null)}
                title={<><span className="wrap-anywhere">{asking?.center_name}</span> 광고 수신</>}
                description={asking === null ? null : `발신자는 ${asking.center_name}${asking.center_contact ? `(${addHyphen(asking.center_contact)})` : ''}이고 프로티는 앱 푸시 전송을 대행합니다.`}
                confirmLabel="동의하고 받기"
                onConfirm={() => mutate({centerId: asking.center_id, isEnabled: true})}
                isConfirmDisabled={isPending || !checks.every(Boolean)}
                cancelLabel="받지 않기"
                onCancel={() => setAsking(null)}
                isStacked
            >
                <p className={captionClassName}>이 지점의 회원 또는 소속 여부, 회원권·PT 이용권 보유 여부, 계정 식별값, 선택과 철회 시각, 기기 푸시 토큰을 대상 확인과 전송에 이용합니다. 동의하지 않아도 가입, 이용권 조회와 수업을 이용할 수 있습니다. 광고 푸시는 08:00부터 21:00 전까지만 보냅니다.</p>
                <div className="flex w-full flex-col gap-[8px]">
                    {agreements.map((label, index) => (
                        <label key={label} className={`flex items-start gap-[8px] ${captionClassName}`}>
                            <input type="checkbox" checked={checks[index]} onChange={event => setChecks(checks.map((value, i) => i === index ? event.target.checked : value))} className="mt-[2px] flex-none"/>
                            <span className="min-w-0 wrap-anywhere">{label}</span>
                        </label>
                    ))}
                </div>
            </ConfirmModal>
        </section>
    );
}
