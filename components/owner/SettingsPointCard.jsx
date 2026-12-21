'use client';

import {useId} from "react";
import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import InfoTip from "@/components/app/InfoTip";
import Skeleton from "@/components/app/Skeleton";
import SwitchTrack from "@/components/app/SwitchTrack";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {showConfirm} from "@/lib/util/dialog";
import {
    bodySmallClassName,
    brandTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
} from "@/components/owner/ownerClassNames";

export default function SettingsPointCard({className = ''}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    const {data: center, isLoading, isError} = useOwnerCenterQuery();

    const pointMutation = useMutation({
        mutationFn: isPointEnabled => ownerCentersApi.updatePoint({is_point_enabled: isPointEnabled ? 1 : 0}),
        onSettled: () => queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    });

    if (isError) return null;

    const isPointEnabled = !isLoading && center.is_point_enabled === 1;
    const canEnablePoint = !isLoading && center.can_enable_point === 1;

    const toggle = async () => {
        if (!isPointEnabled) {
            pointMutation.mutate(true);
            return;
        }

        const isConfirmed = await showConfirm({
            title: '포인트 제공을 끌까요?',
            description: '회원이 적립한 포인트를 사용할 수 없게 돼요. 체크인 포인트 적립도 멈추고, 이미 발급된 쿠폰은 유효기간까지 사용할 수 있어요.',
            confirmLabel: '끄기',
            isDestructive: true,
        });

        if (isConfirmed) pointMutation.mutate(false);
    };

    return (
        <section aria-labelledby={titleId} className={`p-[24px] ${settingsCardClassName} ${className}`}>
            <div className="flex items-start justify-between gap-[16px]">
                <div className="min-w-0">
                    <div className="flex items-center gap-[6px]">
                        <h2 id={titleId} className={settingsCardTitleClassName}>포인트 제공</h2>
                        <InfoTip label="포인트 제공을 끄면" maxWidthClassName="max-w-[480px]">
                            끄면 그 시각부터 포인트 적립이 멈추고, 회원이 가진 포인트는 남지만 쿠폰으로 교환할 수 없어요. 이미 발급된 쿠폰은 유효기간까지 사용할 수 있고, 다시 켜면 남은 포인트를 다시 사용할 수 있어요. 포인트는 적립 후 1년이 지나면 소멸돼요.
                        </InfoTip>
                    </div>
                    <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                        켜면 켠 뒤의 체크인부터 회원에게 포인트가 적립되고, 회원은 회원앱에서 포인트를 교환 쿠폰으로 교환할 수 있어요. 켜기 전 체크인에는 포인트가 적립되지 않아요.
                    </p>
                </div>

                {isLoading ? (
                    <Skeleton className="mt-[2px] h-[24px] w-[76px] flex-none rounded-[12px]"/>
                ) : (
                    <div className="mt-[2px] flex flex-none items-center gap-[10px]">
                        <span aria-hidden="true" className={`font-semibold whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{isPointEnabled ? '켜짐' : '꺼짐'}</span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={isPointEnabled}
                            aria-labelledby={titleId}
                            onClick={toggle}
                            disabled={pointMutation.isPending || (!isPointEnabled && !canEnablePoint)}
                            className="flex-none cursor-pointer rounded-full disabled:cursor-default disabled:opacity-50"
                        >
                            <SwitchTrack isOn={isPointEnabled} size="small"/>
                        </button>
                    </div>
                )}
            </div>

            {!isLoading && !canEnablePoint && (
                <p className={`mt-[12px] font-semibold break-keep ${bodySmallClassName} ${brandTextClassName}`}>
                    회원앱 결제를 받는 헬스장만 포인트를 제공할 수 있어요. 교환 쿠폰은 회원앱 결제에서만 사용되기 때문이에요. 위 토스페이먼츠 결제 카드에서 연동 키를 먼저 등록해주세요.
                </p>
            )}

            <div className="mt-[16px] flex flex-wrap gap-[8px]">
                <Link href="/owner/points" className={settingsCardButtonClassName}>포인트/쿠폰 관리</Link>
            </div>
        </section>
    );
}
