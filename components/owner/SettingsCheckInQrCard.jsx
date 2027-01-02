'use client';

import {useMutation, useQueryClient} from "@tanstack/react-query";
import Skeleton from "@/components/app/Skeleton";
import {SettingsQrImage, SettingsQrImageSkeleton, SettingsQrSaveButton, settingsQrCardClassName} from "@/components/owner/SettingsQrParts";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import useQrCodeImage from "@/hooks/useQrCodeImage";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {getCenterBeacon} from "@/lib/util/beacon";
import {showConfirm} from "@/lib/util/dialog";
import {getCheckInQrUrl} from "@/lib/util/utils";
import {settingsCardButtonClassName, settingsCardDescriptionClassName, settingsCardTitleClassName} from "@/components/owner/ownerClassNames";

// className: 바깥 여백
export default function SettingsCheckInQrCard({className = ''}) {
    const queryClient = useQueryClient();
    const {data: center, isError} = useOwnerCenterQuery();

    // 비콘이 있는 센터는 카드를 그리지 않아 QR 그림도 만들지 않는다
    const isBeaconCenter = center !== undefined && getCenterBeacon(center) !== null;
    const checkInCode = center === undefined || isBeaconCenter ? null : center.check_in_code;
    const qrImage = useQrCodeImage(checkInCode, origin => getCheckInQrUrl(origin, checkInCode));

    const reissueMutation = useMutation({
        mutationFn: () => ownerCentersApi.reissueCheckInCode(),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    });

    const reissue = async () => {
        const isConfirmed = await showConfirm({
            title: '체크인 QR 을 다시 발급할까요?',
            description: '다시 발급하면 지금 붙어있는 QR 로는 체크인할 수 없어요. 새 QR 을 저장해 다시 붙여주세요.',
            confirmLabel: '다시 발급',
            isDestructive: true,
        });

        if (isConfirmed) reissueMutation.mutate();
    };

    // 처음 받기에 실패하면 axiosInstance 가 알림을 띄운다. 이 카드는 그리지 않는다. 비콘이 있는 센터도 그리지 않는다
    if (isError || isBeaconCenter) return null;
    if (center === undefined) return <CheckInQrCardSkeleton className={className}/>;

    return (
        <section className={`${settingsQrCardClassName} ${className}`}>
            <SettingsQrImage qrImage={qrImage} alt="체크인 QR 코드"/>
            <div className="flex min-w-0 flex-1 flex-col">
                <h2 className={settingsCardTitleClassName}>체크인 QR</h2>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                    체크인 비콘이 없는 헬스장은 회원이 앱에서 이 QR 을 찍어 체크인해요. 이미지를 저장해 인쇄한 뒤 헬스장 입구에 붙여주세요.<br/>
                    QR 이 밖으로 퍼졌다면 다시 발급해주세요. 다시 발급하면 예전 QR 로는 체크인할 수 없어요.
                </p>
                <div className="mt-[16px] flex flex-wrap gap-[8px]">
                    <SettingsQrSaveButton qrImage={qrImage} fileName={`체크인 QR ${center.name}.png`}/>
                    <button type="button" onClick={reissue} disabled={reissueMutation.isPending} className={settingsCardButtonClassName}>다시 발급</button>
                </div>
            </div>
        </section>
    );
}

// 센터 정보를 받는 동안의 카드. 카드 높이는 QR 자리(180px)가 정해서 받은 뒤의 카드와 같다
function CheckInQrCardSkeleton({className}) {
    return (
        <section aria-busy="true" className={`${settingsQrCardClassName} ${className}`}>
            <SettingsQrImageSkeleton/>
            <div className="flex min-w-0 flex-1 flex-col">
                {/* 제목 줄 (Body 16px, 줄 높이 24px) */}
                <Skeleton className="my-[4px] h-[16px] w-[88px] rounded-[4px]"/>
                {/* 설명 두 줄 (Body small 14px, 줄 높이 20px) */}
                <div className="mt-[6px] flex flex-col">
                    <Skeleton className="my-[3px] h-[14px] w-[80%] rounded-[4px]"/>
                    <Skeleton className="my-[3px] h-[14px] w-[60%] rounded-[4px]"/>
                </div>
                <div className="mt-[16px] flex gap-[8px]">
                    <Skeleton className="h-[40px] w-[94px] rounded-[10px]"/>
                    <Skeleton className="h-[40px] w-[82px] rounded-[10px]"/>
                </div>
            </div>
        </section>
    );
}
