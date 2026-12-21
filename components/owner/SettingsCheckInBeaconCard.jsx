'use client';

import {useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import InfoTip from "@/components/app/InfoTip";
import Skeleton from "@/components/app/Skeleton";
import SettingsBeaconModal from "@/components/owner/SettingsBeaconModal";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {BEACON_CHECK_IN_OWNER_NOTICE, getCenterBeacon} from "@/lib/util/beacon";
import {showConfirm} from "@/lib/util/dialog";
import {
    bodySmallClassName,
    borderColorClassName,
    primaryTextClassName,
    scrollTargetClassName,
    secondaryTextClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    surfaceClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

const buttonClassName = `flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] border px-[16px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

export default function SettingsCheckInBeaconCard({className = ''}) {
    const queryClient = useQueryClient();
    const {data: center, isLoading, isError} = useOwnerCenterQuery();
    const [isBeaconModalOpen, setIsBeaconModalOpen] = useState(false);
    const [beaconOnOpen, setBeaconOnOpen] = useState(null);

    const unregisterMutation = useMutation({
        mutationFn: () => ownerCentersApi.deleteBeacon(),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    });

    const unregister = async () => {
        const isConfirmed = await showConfirm({
            title: '체크인 비콘 등록을 해제할까요?',
            description: '해제하면 회원이 앱 비콘으로 체크인하지 않고 체크인 QR 로 체크인해요. 체크인 QR 카드에서 QR 이미지를 저장해 헬스장 입구에 붙여주세요.',
            confirmLabel: '등록 해제',
            isDestructive: true,
        });

        if (isConfirmed) unregisterMutation.mutate();
    };

    if (isError) return null;

    const beacon = isLoading ? null : getCenterBeacon(center);

    const openBeaconModal = () => {
        setBeaconOnOpen(beacon);
        setIsBeaconModalOpen(true);
    };

    return (
        <>
            <section id="check-in-beacon" data-owner-guide="check-in-beacon" className={`p-[24px] ${scrollTargetClassName} ${settingsCardClassName} ${className}`}>
                <div className="flex items-center gap-[6px]">
                    <h2 className={settingsCardTitleClassName}>체크인 비콘</h2>
                    <InfoTip label="비콘 UUID, Major 확인 방법" maxWidthClassName="max-w-[480px]">
                        비콘 제조사의 설정 앱으로 비콘에 연결하시면 UUID 와 Major 를 확인하실 수 있어요. 헬스장에 비콘을 여러 대 두셨다면 모든 비콘의 UUID 와 Major 를 같게 맞춰주세요.
                    </InfoTip>
                </div>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                    비콘을 등록하면 {BEACON_CHECK_IN_OWNER_NOTICE}<br/>
                    비콘을 등록한 헬스장은 체크인 QR 로 체크인할 수 없어요.
                </p>

                {isLoading ? (
                    <Skeleton className="mt-[19px] mb-[3px] h-[14px] w-[360px] max-w-full rounded-[4px]"/>
                ) : beacon === null ? (
                    <p className={`mt-[16px] font-normal ${bodySmallClassName} ${tertiaryTextClassName}`}>등록한 비콘이 없어요</p>
                ) : (
                    <dl className={`mt-[16px] flex flex-wrap gap-x-[24px] ${bodySmallClassName}`}>
                        <div className="flex min-w-0 items-baseline gap-[12px]">
                            <dt className={`flex-none font-bold ${secondaryTextClassName}`}>UUID</dt>
                            <dd className={`min-w-0 font-semibold break-all ${primaryTextClassName}`}>{beacon.uuid}</dd>
                        </div>
                        <div className="flex items-baseline gap-[12px]">
                            <dt className={`flex-none font-bold ${secondaryTextClassName}`}>Major</dt>
                            <dd className={`font-semibold ${primaryTextClassName}`}>{beacon.major === null ? '미지정 (이 UUID 비콘 모두)' : beacon.major}</dd>
                        </div>
                    </dl>
                )}

                <div className="mt-[16px] flex flex-wrap gap-[8px]">
                    {isLoading ? (
                        <Skeleton className="h-[40px] w-[90px] rounded-[10px]"/>
                    ) : (
                        <>
                            <button type="button" onClick={openBeaconModal} className={buttonClassName} aria-haspopup="dialog">
                                {beacon === null ? '비콘 등록' : '비콘 변경'}
                            </button>
                            {beacon !== null && (
                                <button type="button" onClick={unregister} disabled={unregisterMutation.isPending} className={buttonClassName}>등록 해제</button>
                            )}
                        </>
                    )}
                </div>
            </section>

            <SettingsBeaconModal isOpen={isBeaconModalOpen} onClose={() => setIsBeaconModalOpen(false)} beacon={beaconOnOpen}/>
        </>
    );
}
