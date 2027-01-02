'use client';

import {useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import InfoTip from "@/components/app/InfoTip";
import Skeleton from "@/components/app/Skeleton";
import SettingsTossKeyModal from "@/components/owner/SettingsTossKeyModal";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {TOSS_SIGNUP_URL} from "@/lib/util/constants";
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

// className: 바깥 여백
export default function SettingsTossPaymentsCard({className = ''}) {
    const queryClient = useQueryClient();
    const {data: center, isLoading, isError} = useOwnerCenterQuery();
    const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
    // 키 등록 모달 제목(키 등록, 키 변경)은 연 때의 등록 여부로 정한다. 처음 등록한 뒤 센터 정보를 다시 받아도 닫히는 모달 제목이 키 변경으로 바뀌지 않게
    const [isRegisteredOnOpen, setIsRegisteredOnOpen] = useState(false);

    const unregisterMutation = useMutation({
        mutationFn: () => ownerCentersApi.deleteTossKey(),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    });

    const unregister = async () => {
        const isConfirmed = await showConfirm({
            title: '토스페이먼츠 키 등록을 해제할까요?',
            description: `해제하면 회원이 결제 없이 PT를 예약하고 결제는 헬스장에서 받아요. 이미 받은 결제는 해제한 뒤에도 환불할 수 있어요.${center.is_point_enabled === 1 ? ' 포인트 제공도 함께 꺼져서 회원이 적립한 포인트를 사용할 수 없게 돼요.' : ''}`,
            confirmLabel: '등록 해제',
            isDestructive: true,
        });

        if (isConfirmed) unregisterMutation.mutate();
    };

    // 처음 받기에 실패하면 axiosInstance 가 알림을 띄운다. 이 카드는 그리지 않는다
    if (isError) return null;

    const isRegistered = !isLoading && center.toss_client_key !== null;

    const openKeyModal = () => {
        setIsRegisteredOnOpen(isRegistered);
        setIsKeyModalOpen(true);
    };

    // 키 등록 모달은 카드 밖에 그린다. 카드 모양(settingsCardClassName)의 drop-shadow 는 CSS filter 라서, 안에 그리면 화면에 고정해야 할 모달이 카드 기준으로 놓이고 아래 카드에 가려진다
    return (
        <>
            <section id="toss-payments" data-owner-guide="toss-payments" className={`p-[24px] ${scrollTargetClassName} ${settingsCardClassName} ${className}`}>
                <div className="flex items-center gap-[6px]">
                    <h2 className={settingsCardTitleClassName}>토스페이먼츠 결제</h2>
                    {/* 설명이 두 문장이라 기본 폭(240px)이면 여섯 줄로 길어져서 넓힌다 */}
                    <InfoTip label="토스페이먼츠 키 등록 방법" maxWidthClassName="max-w-[480px]">
                        가입 신청 버튼을 누르셔서 토스페이먼츠에 가입하고 전자결제를 신청해주세요. 심사가 끝나면 토스페이먼츠 개발자센터 API 키 메뉴에서 주문서형, 결제창형 연동 키를 확인하실 수 있어요.
                    </InfoTip>
                </div>
                <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                    회원이 앱에서 PT를 예약할 때 토스페이먼츠로 결제하고, 결제 대금은 토스페이먼츠에 가입할 때 입력하신 헬스장 계좌로 정산돼요.<br/>
                    키를 등록하기 전에는 회원이 결제 없이 PT를 예약하고 결제는 헬스장에서 받아요.
                </p>

                {/* 등록한 클라이언트 키. 키는 40자 안팎이라 카드 폭이 좁으면 줄을 바꾼다 */}
                {isLoading ? (
                    <Skeleton className="mt-[19px] mb-[3px] h-[14px] w-[360px] max-w-full rounded-[4px]"/>
                ) : (
                    <p className={`mt-[16px] flex min-w-0 items-baseline gap-[12px] ${bodySmallClassName}`}>
                        <span className={`flex-none font-bold ${secondaryTextClassName}`}>클라이언트 키</span>
                        {isRegistered ? (
                            <span className={`min-w-0 font-semibold break-all ${primaryTextClassName}`}>{center.toss_client_key}</span>
                        ) : (
                            <span className={`min-w-0 font-normal ${tertiaryTextClassName}`}>등록한 키가 없어요</span>
                        )}
                    </p>
                )}

                <div className="mt-[16px] flex flex-wrap gap-[8px]">
                    <a href={TOSS_SIGNUP_URL} target="_blank" rel="noopener noreferrer" className={buttonClassName}>가입 신청</a>
                    <button type="button" onClick={openKeyModal} disabled={isLoading} className={buttonClassName} aria-haspopup="dialog">
                        {isRegistered ? '키 변경' : '키 등록'}
                    </button>
                    {isRegistered && (
                        <button type="button" onClick={unregister} disabled={unregisterMutation.isPending} className={buttonClassName}>등록 해제</button>
                    )}
                </div>
            </section>

            <SettingsTossKeyModal isOpen={isKeyModalOpen} onClose={() => setIsKeyModalOpen(false)} isRegistered={isRegisteredOnOpen}/>
        </>
    );
}
