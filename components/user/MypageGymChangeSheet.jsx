'use client';

import {useRouter} from "next/navigation";
import GymChangeSheet from "@/components/user/GymChangeSheet";
import useGrantedDeviceLocation from "@/hooks/useGrantedDeviceLocation";
import useInquiryCentersQuery from "@/hooks/useInquiryCentersQuery";
import useSelectCenterMutation from "@/hooks/useSelectCenterMutation";
import useTodayWorkoutQuery from "@/hooks/useTodayWorkoutQuery";
import {showConfirm} from "@/lib/util/dialog";
import {getDirectionParticle, isNetworkOrServerError} from "@/lib/util/utils";
import {WorkoutStatus} from "@/enums/statuses";

// 회원앱 마이(1:5194) 센터 줄(센터명과 아래 화살표)을 누르면 띄우는 헬스장변경 시트(1:5503). Figma 에 없는 연결이고 사용자 지시(11-25)로 더했다 (퍼블리싱 결정.md 마이)
// 목록은 문의 화면의 헬스장변경 시트와 같은 회원과 이어진 센터(GET /api/inquiries/centers, useInquiryCentersQuery)다. 시트를 열 때 받는다
//   위치 권한을 이미 받은 사람이면 시트를 열 때 기기 위치도 받아 목록에 넣어 카드에 거리를 보인다 (useGrantedDeviceLocation. 권한 창은 띄우지 않는다)
// 선택하기는 확인 창(시안 '센터 변경 / 확인')을 거쳐 고른 센터로 지금 센터를 바꾸고(POST /api/center-users, useSelectCenterMutation) 마이에 남은 채 시트를 닫는다. 지금 센터를 그대로 골랐으면 요청 없이 닫는다
// 목록에 없는 헬스장(처음 가는 헬스장, 대표가 미리 등록해 아직 이어지지 않은 헬스장)은 [다른 헬스장 찾기] 로 전체 센터에서 고른다 (/mypage/center)
// isOpen: 열림 여부, onClose: 닫기, currentCenterId: 지금 센터 id (저장된 내 정보의 center_id)
export default function MypageGymChangeSheet({isOpen, onClose, currentCenterId}) {
    const location = useGrantedDeviceLocation(isOpen);
    const {data: centers, isError} = useInquiryCentersQuery(location, {enabled: isOpen});
    // 연결 실패와 서버 오류는 오류 화면 대신 창으로 알린다
    const selectMutation = useSelectCenterMutation(onClose, {skipErrorPage: true});
    const {data: todayWorkout} = useTodayWorkoutQuery();
    const router = useRouter();

    const changeCenter = (centerId, currentName) => selectMutation.mutate({center_id: centerId}, {
        onError: async (error) => {
            if (!isNetworkOrServerError(error)) return;

            const isRetrying = await showConfirm({
                title: '센터 정보를 바꾸지 못했어요',
                description: `${currentName === undefined ? '' : `현재 센터는 ${currentName}이에요.\n`}연결 상태를 확인하고 다시 시도해 주세요.`,
                cancelLabel: '닫기', confirmLabel: '다시 시도',
            });
            if (isRetrying) changeCenter(centerId, currentName);
        },
    });

    const selectCenter = async (centerId) => {
        if (centerId === currentCenterId) {
            onClose();
            return;
        }

        if (todayWorkout?.status === WorkoutStatus.IN_PROGRESS) {
            const isGoingToWorkout = await showConfirm({title: '운동 중에는 센터를 바꿀 수 없어요', description: '진행 중인 운동 기록을 마친 후\n이용할 센터를 다시 선택해 주세요.', cancelLabel: '닫기', confirmLabel: '운동으로 이동'});
            if (isGoingToWorkout) router.push('/home');
            return;
        }

        const nameOf = id => centers.find(center => center.id === id)?.name;
        const currentName = nameOf(currentCenterId);
        const nextName = nameOf(centerId);
        const isConfirmed = await showConfirm({
            title: '이용할 센터를 바꿀까요?',
            description: `${currentName === undefined ? '' : `${currentName}에서 `}${nextName}${getDirectionParticle(nextName)} 홈과 수업 정보를 전환해요.`,
            confirmLabel: '센터 변경',
            cancelLabel: '취소',
        });
        if (isConfirmed) changeCenter(centerId, currentName);
    };

    return (
        <GymChangeSheet
            isOpen={isOpen}
            onClose={onClose}
            centers={centers}
            isCentersError={isError}
            selectedCenterId={currentCenterId}
            onSelect={selectCenter}
            isSelectPending={selectMutation.isPending}
            findOtherHref="/mypage/center"
        />
    );
}
