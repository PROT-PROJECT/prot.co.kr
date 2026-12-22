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

// 설정 헬스장 정보의 체크인 비콘 카드 (사용자 지시 12-11). Figma 에 없는 카드라 같은 화면의 설정 카드 모양(settingsCardClassName)으로 그린다
// 비콘을 등록한 헬스장은 회원이 앱에서 운동을 시작한 뒤와 운동 중에 비콘으로만 체크인하고 체크인 QR 로는 체크인할 수 없다 (사용자 결정 12-15). 등록하지 않은 헬스장은 아래 체크인 QR 카드의 QR 로 체크인한다 (SettingsCheckInQrCard)
//   관리자도 관리자 웹 센터 관리에서 같은 값을 입력한다. 대표는 Major 를 비울 수 없다 (SettingsBeaconModal)
// 비콘 값은 GET /api/owner/center 의 beacon_uuid, beacon_major 다 (등록하지 않았으면 null). 관리자가 Major 를 비워둔 헬스장은 그 UUID 비콘을 모두 받아 미지정으로 보여준다
// [비콘 등록], [비콘 변경] 은 비콘 등록 모달(SettingsBeaconModal)을 띄운다
// [등록 해제] 는 공용 확인 모달로 한 번 묻고 DELETE /api/owner/center/beacon 뒤 센터 정보를 다시 받는다. 아래에 체크인 QR 카드가 다시 보인다
// 대시보드 시작 가이드 칸(주소 #check-in-beacon)과 코치마크가 이 카드를 짚는다 (사용자 지시 12-14). 비콘을 등록하면 시작 가이드의 체크인 비콘 등록을 마친 것으로 본다 (ownerStartGuide.js)
//   주소로 스크롤해 올 때 머리줄에 가려지지 않게 위 여백을 둔다 (scrollTargetClassName)

const buttonClassName = `flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] border px-[16px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

// className: 바깥 여백
export default function SettingsCheckInBeaconCard({className = ''}) {
    const queryClient = useQueryClient();
    const {data: center, isLoading, isError} = useOwnerCenterQuery();
    const [isBeaconModalOpen, setIsBeaconModalOpen] = useState(false);
    // 비콘 등록 모달의 제목과 칸 값은 연 때의 비콘으로 정한다. 등록한 뒤 센터 정보를 다시 받아도 닫히는 모달이 바뀌지 않게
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

    // 처음 받기에 실패하면 axiosInstance 가 알림을 띄운다. 이 카드는 그리지 않는다
    if (isError) return null;

    const beacon = isLoading ? null : getCenterBeacon(center);

    const openBeaconModal = () => {
        setBeaconOnOpen(beacon);
        setIsBeaconModalOpen(true);
    };

    // 비콘 등록 모달은 카드 밖에 그린다. 카드 모양(settingsCardClassName)의 drop-shadow 는 CSS filter 라서, 안에 그리면 화면에 고정해야 할 모달이 카드 기준으로 놓이고 아래 카드에 가려진다
    return (
        <>
            <section id="check-in-beacon" data-owner-guide="check-in-beacon" className={`p-[24px] ${scrollTargetClassName} ${settingsCardClassName} ${className}`}>
                <div className="flex items-center gap-[6px]">
                    <h2 className={settingsCardTitleClassName}>체크인 비콘</h2>
                    {/* 설명이 두 문장이라 기본 폭(240px)이면 길어져서 넓힌다 */}
                    <InfoTip label="비콘 UUID, Major 확인 방법" maxWidthClassName="max-w-[480px]">
                        비콘 제조사의 설정 앱으로 비콘에 연결하시면 UUID 와 Major 를 확인하실 수 있어요. 헬스장에 비콘을 여러 대 두셨다면 모든 비콘의 UUID 와 Major 를 같게 맞춰주세요.
                    </InfoTip>
                </div>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                    비콘을 등록하면 {BEACON_CHECK_IN_OWNER_NOTICE}<br/>
                    비콘을 등록한 헬스장은 체크인 QR 로 체크인할 수 없어요.
                </p>

                {/* 등록한 비콘. UUID 는 36자라 카드 폭이 좁으면 Major 가 다음 줄로 간다 */}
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

                {/* 받는 동안은 비콘이 있는지 몰라 버튼 글자(비콘 등록, 비콘 변경)가 바뀌어 보이지 않게 버튼 자리를 회색 상자로 둔다 */}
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
