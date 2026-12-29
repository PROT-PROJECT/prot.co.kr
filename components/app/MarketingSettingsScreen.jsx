'use client';

import {useState} from "react";
import Link from "next/link";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import FlowScreen, {FlowSection, StateModal, flowAccentClassName} from "@/components/app/FlowScreen";
import MarketingPolicy, {MARKETING_POLICY_TITLE} from "@/components/app/MarketingPolicy";
import {notificationSettingSources} from "@/components/app/NotificationSettingList";
import PolicyOverlayButton from "@/components/app/PolicyOverlayButton";
import SwitchTrack from "@/components/app/SwitchTrack";
import {menuRowClassName} from "@/components/app/commonClassNames";
import useAuth from "@/hooks/useAuth";
import marketingCentersApi from "@/lib/api/marketingCentersApi";
import {NotificationSettingType} from "@/enums/types";
import {addHyphen} from "@/lib/util/utils";

// 광고 수신 설정 (법적문서 S11). Figma '알림 설정 / 광고 수신 관리', '수신 동의 철회', '수신 설정 저장 실패' (2186:42927)
// 시안의 저장하기 버튼은 두지 않고 스위치를 누르면 바로 저장한다 (끄기는 바로 적용해야 하고, 여러 지점을 한 번에 보내면 일부만 저장될 수 있다)
// 지점 광고를 켤 때는 이용 동의와 수신 동의를 둘 다 고르게 한다
const sources = {
    user: {prefix: '/api', queryKey: ['marketing-centers'], settingsHref: '/mypage/notification-settings'},
    trainer: {prefix: '/api/trainer', queryKey: ['trainer', 'marketing-centers'], settingsHref: '/trainer/mypage/notification-settings'},
};

const captionClassName = 'font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const useMarketingCentersQuery = (source) => useQuery({
    queryKey: source.queryKey,
    queryFn: () => marketingCentersApi.index(source.prefix).then(response => response.data.data),
});

// 알림 설정 화면에서 광고 수신 설정으로 가는 줄. 연결한 지점이 없으면 그리지 않는다 (프로티 광고는 알림 설정의 스위치로 끈다)
export function MarketingSettingsLink({variant}) {
    const source = sources[variant];
    const {data: centers} = useMarketingCentersQuery(source);

    if (!centers?.length) return null;

    return (
        <div className="mt-[18px] px-[20px]">
            <Link href={`${source.settingsHref}/marketing`} className={`${menuRowClassName} font-semibold text-[length:var(--prot-body-fontsize)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                헬스장 광고 수신 설정<span aria-hidden>›</span>
            </Link>
        </div>
    );
}

function ToggleRow({label, isEnabled, disabled, onToggle}) {
    return (
        <li className="flex items-center justify-between gap-[12px] py-[6px]">
            <span className="min-w-0 wrap-anywhere">{label}</span>
            <button type="button" role="switch" aria-checked={isEnabled} aria-label={label} onClick={onToggle} disabled={disabled} className="relative flex-none cursor-pointer rounded-full touch-target disabled:cursor-default disabled:opacity-40">
                <SwitchTrack isOn={isEnabled} size="small"/>
            </button>
        </li>
    );
}

export default function MarketingSettingsScreen({variant}) {
    const source = sources[variant];
    const settingSource = notificationSettingSources[variant];
    const queryClient = useQueryClient();
    const {refreshUser} = useAuth(settingSource.guard);
    const [asking, setAsking] = useState(null);
    const [checks, setChecks] = useState([false, false]);
    // 철회를 마쳤으면 {name}, 저장에 실패했으면 {failed: 다시 보낼 값}
    const [notice, setNotice] = useState(null);

    const {data: settings} = useQuery({
        queryKey: settingSource.queryKey,
        queryFn: () => settingSource.api.index().then(response => response.data.data),
    });
    const {data: centers} = useMarketingCentersQuery(source);
    const promotion = settings?.find(setting => setting.type === NotificationSettingType.PROMOTION);

    // center 가 null 이면 프로티 광고(알림 설정의 프로모션)다
    const {mutate, isPending} = useMutation({
        mutationFn: ({center, isEnabled}) => (center
            ? marketingCentersApi.update(source.prefix, center.center_id, isEnabled, {skipAlert: true, skipErrorPage: true})
            : settingSource.api.update({type: NotificationSettingType.PROMOTION, is_enabled: isEnabled ? 1 : 0}, {skipAlert: true, skipErrorPage: true})
        ).then(response => response.data.data),
        onSuccess: (changed, {center, isEnabled}) => {
            queryClient.setQueryData(center ? source.queryKey : settingSource.queryKey, changed);
            if (!center) refreshUser();
            if (!isEnabled) setNotice({name: center ? center.center_name : '프로티'});
        },
        onError: (error, variables) => setNotice({failed: variables}),
        onSettled: () => setAsking(null),
    });

    const toggle = (center) => {
        if (center.is_enabled === 1) return mutate({center, isEnabled: false});
        setChecks([false, false]);
        setAsking(center);
    };

    const agreements = asking === null ? [] : [
        `[선택] ${asking.center_name}의 혜택 안내를 위해 위 개인정보를 이용하는 데 동의합니다.`,
        `[선택] ${asking.center_name}의 광고성 앱 푸시를 받겠습니다.`,
    ];

    return (
        <FlowScreen title="광고 수신 설정" fallbackHref={source.settingsHref} badge="선택 동의" heading="받고 싶은 소식을 골라 주세요" description="추가한 헬스장의 혜택 알림은 처음에 꺼져 있어요.">
            <FlowSection title="프로티와 헬스장 소식">
                <ul>
                    {promotion && <ToggleRow label="프로티 소식" isEnabled={promotion.is_enabled === 1} disabled={isPending} onToggle={() => mutate({center: null, isEnabled: promotion.is_enabled !== 1})}/>}
                    {centers?.map(center => (
                        <ToggleRow key={center.center_id} label={`${center.center_name} 혜택`} isEnabled={center.is_enabled === 1} disabled={isPending} onToggle={() => toggle(center)}/>
                    ))}
                </ul>
                <PolicyOverlayButton Policy={MarketingPolicy} label={MARKETING_POLICY_TITLE}>{MARKETING_POLICY_TITLE} 보기</PolicyOverlayButton>
            </FlowSection>
            <FlowSection title="서비스 알림">
                <p className="break-keep">예약 변경과 같은 서비스 안내는 광고 수신 설정과 관계없이 보내드려요.</p>
                <Link href={source.settingsHref} className={flowAccentClassName}>서비스 알림 설정 보기</Link>
            </FlowSection>

            <ConfirmModal
                isOpen={asking !== null}
                onClose={() => setAsking(null)}
                title={<><span className="wrap-anywhere">{asking?.center_name}</span> 광고 수신</>}
                description={asking === null ? null : `발신자는 ${asking.center_name}${asking.center_contact ? `(${addHyphen(asking.center_contact)})` : ''}이고 프로티는 앱 푸시 전송을 대행합니다.`}
                confirmLabel="동의하고 받기"
                onConfirm={() => mutate({center: asking, isEnabled: true})}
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

            <StateModal isOpen={notice?.name !== undefined} onClose={() => setNotice(null)} title="광고 수신 동의를 철회했어요" confirmLabel="확인" onConfirm={() => setNotice(null)}>
                {notice?.name} 혜택 알림을 껐어요.<br/>예약 알림은 계속 받을 수 있어요.
            </StateModal>
            <StateModal
                isOpen={notice?.failed !== undefined}
                onClose={() => setNotice(null)}
                title="변경 사항을 저장하지 못했어요"
                cancelLabel="닫기"
                onCancel={() => setNotice(null)}
                confirmLabel="다시 시도"
                onConfirm={() => {
                    mutate(notice.failed);
                    setNotice(null);
                }}
            >
                기존 수신 설정을 유지했어요.<br/>연결 상태를 확인한 뒤 다시 시도해 주세요.
            </StateModal>
        </FlowScreen>
    );
}
