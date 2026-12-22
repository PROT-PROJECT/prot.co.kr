'use client';

import {useRef} from "react";
import {useRouter} from "next/navigation";
import useAuth from "@/hooks/useAuth";
import useSelectTrainerCenterMutation from "@/hooks/useSelectTrainerCenterMutation";
import {useTrainerUserSync} from "@/components/trainer/TrainerUserSync";

/*
 * 트레이너앱에서 다른 근무 센터의 화면으로 갈 때 그 센터를 지금 센터로 고른 뒤 간다
 * 회원 상세, 지난 수업 기록, 게시글은 지금 센터 것만 열리고 수업 예약 승인은 지금 센터 신청만 승인할 수 있어서다 (ApiController::getManagedCenterUserOrFail 등)
 * 알림 화면의 다가오는 일정 줄(정해야할것 트레이너연동-7), 알림 카드와 푸시(트레이너연동-28)가 쓴다. 센터는 홈 헬스장 변경과 같은 API 로 고른다
 *   centerId 가 null 이면 센터와 상관없는 화면이라 고르지 않는다
 *   이번에 연 뒤 내 정보를 아직 맞추지 않았으면(TrainerUserSync) 저장된 지금 센터가 서버와 다를 수 있어 같은 센터여도 고른다
 *   로그인하지 않았으면 고르지 않고 바로 간다 (그 화면이 로그인으로 보낸다). 내 정보는 부를 때 읽는다
 *   고르는 동안 다시 부르면 무시한다. 고르기에 실패하면(그 센터 소속이 없어짐 등) axios 가 서버 문구를 알림으로 띄우고 지금 화면에 남는다
 * openInCenter(href, centerId): 화면이 직접 옮길 때 (푸시)
 * handleLinkClick(event, href, centerId): href 로 가는 링크를 누를 때 (알림 카드, 다가오는 일정 줄). 고를 필요가 없으면 링크대로 간다
 */
export default function useOpenInTrainerCenter() {
    const router = useRouter();
    const {user, isAuthenticated} = useAuth('trainer');
    const {isChecked} = useTrainerUserSync();
    const targetHrefRef = useRef(null);
    const {mutate: selectCenter, isPending} = useSelectTrainerCenterMutation({onSelected: () => router.push(targetHrefRef.current)});

    const needsCenterSelect = (centerId) => centerId !== null && isAuthenticated && (!isChecked || centerId !== user.center_id);

    const selectCenterAndOpen = (href, centerId) => {
        if (isPending) return;

        targetHrefRef.current = href;
        selectCenter(centerId);
    };

    const openInCenter = (href, centerId) => {
        if (needsCenterSelect(centerId)) {
            selectCenterAndOpen(href, centerId);
            return;
        }
        router.push(href);
    };

    const handleLinkClick = (event, href, centerId) => {
        if (!needsCenterSelect(centerId)) return;

        event.preventDefault();
        selectCenterAndOpen(href, centerId);
    };

    return {openInCenter, handleLinkClick};
}
