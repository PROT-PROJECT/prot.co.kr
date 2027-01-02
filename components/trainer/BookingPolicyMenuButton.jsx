'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import MenuRowContent from "@/components/app/MenuRowContent";
import SwitchTrack from "@/components/app/SwitchTrack";
import {menuRowClassName} from "@/components/app/commonClassNames";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import {recordCardClassName, recordPrimaryButtonClassName} from "@/components/trainer/LessonRecordParts";
import useAuth from "@/hooks/useAuth";
import useTrainerProfileQuery, {trainerProfileQueryKey} from "@/hooks/useTrainerProfileQuery";
import trainerProfileApi from "@/lib/api/trainer/trainerProfileApi";
import {formatCancelPolicy} from "@/lib/util/utils";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export default function BookingPolicyMenuButton({label}) {
    const [isOpen, setIsOpen] = useState(false);
    const {data: profile} = useTrainerProfileQuery();

    return (
        <>
            {/* 지금 값을 받기 전에는 시트를 열지 않는다 (마이 프로필 카드와 같은 쿼리라 보통 이미 받아 두었다) */}
            <button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen(true)} disabled={profile === undefined} className={`${menuRowClassName} disabled:cursor-default`}>
                <MenuRowContent label={label}/>
            </button>
            {profile !== undefined && <BookingPolicySheet isOpen={isOpen} onClose={() => setIsOpen(false)} trainerProfile={profile.trainer_profile}/>}
        </>
    );
}

// isOpen: 열림 여부, onClose: 닫기 (손잡이, X, 딤, 끌어내리기, 기기 뒤로가기, 저장 뒤), trainerProfile: 내 프로필의 trainer_profile (지금 값)
function BookingPolicySheet({isOpen, onClose, trainerProfile}) {
    // 설정 항목 이름 요소 id 의 앞부분 (스위치의 aria-labelledby)
    const itemIdPrefix = useId();
    const queryClient = useQueryClient();
    const [policy, setPolicy] = useState(null);

    const currentPolicy = policy ?? {allows_booking_reschedule: trainerProfile.allows_booking_reschedule};

    const close = () => {
        setPolicy(null);
        onClose();
    };

    const saveMutation = useMutation({
        mutationFn: () => trainerProfileApi.updateBookingPolicy(currentPolicy),
        onSuccess: () => {
            close();
            return queryClient.invalidateQueries({queryKey: trainerProfileQueryKey});
        },
    });

    const isOn = currentPolicy.allows_booking_reschedule === 1;
    const toggle = () => setPolicy({allows_booking_reschedule: isOn ? 0 : 1});
    const center = useAuth('trainer').user?.center;
    // 취소 기준은 센터(대표)가 정한다. 트레이너가 정하는 것은 예약 시간 변경 허용뿐이다
    const cancelRule = center?.booking_cancel_policy ? formatCancelPolicy(center.booking_cancel_policy, center.booking_cancel_hours) : null;
    const titleId = `${itemIdPrefix}-reschedule`;
    const cardTitleClassName = `font-bold ${bodySmallClassName} ${primaryTextClassName}`;
    const cardTextClassName = `font-normal whitespace-pre-line ${bodySmallClassName} ${secondaryTextClassName}`;

    return (
        <TitledBottomSheet isOpen={isOpen} onClose={close} title="예약 변경·취소 기준" description="취소 기준은 센터에서 정한 값이 모든 PT에 적용돼요.">
            <div className="flex flex-col gap-[10px] px-[22px] pt-[19px]">
                <div className={`flex items-center gap-[12px] ${recordCardClassName}`}>
                    <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                        <p id={titleId} className={cardTitleClassName}>예약 시간 변경</p>
                        <p className={cardTextClassName}>{isOn ? '예약 후 24시간 안에 회원이 1회 바로 바꿀 수 있어요.' : '회원이 확정된 예약 시간을 바꿀 수 없어요.'}</p>
                    </div>
                    <button type="button" role="switch" aria-checked={isOn} aria-labelledby={titleId} onClick={toggle} className="relative flex-none cursor-pointer rounded-full touch-target">
                        <SwitchTrack isOn={isOn} size="medium"/>
                    </button>
                </div>
                {cancelRule !== null && (
                    <div className={`flex flex-col gap-[6px] ${recordCardClassName}`}>
                        <p className={cardTitleClassName}>{`${cancelRule} 취소`}</p>
                        <p className={cardTextClassName}>{'마감 후 취소하면 1회가 차감돼요.\n노쇼 처리 시에도 1회가 차감돼요.'}</p>
                    </div>
                )}
            </div>

            <div className="flex px-[22px] pt-[16px] pb-[22px]">
                <button type="button" onClick={() => (policy === null ? close() : saveMutation.mutate())} disabled={saveMutation.isPending} className={recordPrimaryButtonClassName}>{policy === null ? '확인' : '저장하기'}</button>
            </div>
        </TitledBottomSheet>
    );
}
