'use client';

import {useEffect} from "react";
import {useRouter} from "next/navigation";
import useAuth from "@/hooks/useAuth";
import useTrainerCenterTrainersQuery from "@/hooks/useTrainerCenterTrainersQuery";
import {showConfirm} from "@/lib/util/dialog";

// 지금 센터가 근무 센터 목록에서 빠진 때 (대표가 퇴사 처리). Figma '센터 전환 / 접근 해제' (1836:36599). 탭을 연 동안 센터마다 한 번 알린다
export default function TrainerCenterAccessNotice() {
    const router = useRouter();
    const {user} = useAuth('trainer');
    const centerId = user?.center?.id;
    const {data: centerTrainers, isFetching} = useTrainerCenterTrainersQuery(centerId !== undefined);
    const isRemoved = centerId !== undefined && !isFetching && centerTrainers !== undefined && !centerTrainers.some(row => row.center.id === centerId);

    useEffect(() => {
        const key = `prot_center_removed_${centerId}`;
        if (!isRemoved || sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, '1');
        showConfirm({
            title: '센터에 접근할 수 없어요',
            description: '근무 권한이 변경되었어요.\n센터 관리자에게 등록 상태를 확인해 주세요.',
            confirmLabel: '다른 센터 선택',
        }).then(isConfirmed => {
            if (isConfirmed) router.push('/trainer/mypage/gyms');
        });
    }, [isRemoved, centerId, router]);

    return null;
}
