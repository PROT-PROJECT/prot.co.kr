import {useMutation, useQueryClient} from "@tanstack/react-query";
import {growthQueryKey} from "@/hooks/useGrowthQuery";
import {pointSummaryQueryKey} from "@/hooks/usePointSummaryQuery";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import checkInsApi from "@/lib/api/checkInsApi";
import {CHECK_IN_NO_MEMBERSHIP_MESSAGE} from "@/lib/util/constants";
import {isRejectedWith} from "@/lib/util/utils";

// 체크인 입장(POST /api/check-ins) (04, 정해야할것 00-7, 04-G, 사용자 지시 11-30, 12-09)
// 입장은 두 가지다. 비콘이 있는 센터는 앱에서 운동을 시작한 뒤 센터 비콘을 감지하면(AppBeaconCheckIn) 비콘 값({beacon_uuid, beacon_major}과 감지한 비콘의 beacon_minor, beacon_rssi), 비콘이 없는 센터는 센터 체크인 QR 을 찍으면(QrCheckIn) QR 코드 값({check_in_code})을 보낸다 (사용자 지시 12-11)
// 퇴장은 따로 보내지 않는다. 회원이 운동을 끝내면 서버가 그 시각으로 남기고, 운동을 끝내지 않은 출석은 서버가 입장 6시간 뒤 자동 퇴장으로 남긴다 (사용자 결정 12-15, 정해야할것 04-N)
// 회원권 판정은 서버가 한다. 서버가 회원권 없음 문구(CHECK_IN_NO_MEMBERSHIP_MESSAGE)로 거절하면 알림 대신 회원권 없음 모달을 띄운다
//   그 밖의 거절(다른 헬스장 비콘이나 QR, 오늘 이미 체크인)은 axiosInstance 가 서버 문구를 알림으로 띄운다. 비콘 체크인은 requestConfig 로 알림을 끈다
// onCheckedIn: 입장한 뒤, onNoMembership: 회원권이 없어 거절됐을 때
// requestConfig: 입장 요청 설정 (화면 뒤에서 보내는 비콘 체크인은 BACKGROUND_REQUEST_CONFIG)
// 실패마다 따로 할 일(비콘 체크인의 다시 보내기)은 checkIn 의 두 번째 인자({onError})로 넘긴다
export default function useCheckIn({onCheckedIn = () => {}, onNoMembership = () => {}, requestConfig = {}}) {
    const queryClient = useQueryClient();

    // 출석 달력, 최근 출석, 마이 총 출석, 회원 성장(누적 출석, 경험치, 칭호)과 오늘 운동 응답의 오늘 출석(is_checked_in, 비콘 체크인 AppBeaconCheckIn 이 본다)이 바뀐다
    const invalidateCheckIns = () => Promise.all([
        queryClient.invalidateQueries({queryKey: ['check-ins']}),
        queryClient.invalidateQueries({queryKey: pointSummaryQueryKey}),
        queryClient.invalidateQueries({queryKey: ['coupons']}),
        queryClient.invalidateQueries({queryKey: ['mypage']}),
        queryClient.invalidateQueries({queryKey: growthQueryKey}),
        queryClient.invalidateQueries({queryKey: todayWorkoutQueryKey}),
    ]);

    const checkInMutation = useMutation({
        mutationFn: (params) => checkInsApi.store(params, {...requestConfig, skipAlertMessages: [CHECK_IN_NO_MEMBERSHIP_MESSAGE]}).then(response => response.data.data),
        onSuccess: (checkIn) => {
            onCheckedIn(checkIn);
            return invalidateCheckIns();
        },
        onError: (error) => {
            if (isRejectedWith(error, CHECK_IN_NO_MEMBERSHIP_MESSAGE)) onNoMembership();
        },
    });

    return {
        // params: 비콘 {beacon_uuid, beacon_major, beacon_minor, beacon_rssi} 또는 QR {check_in_code}. 두 번째 인자는 그 요청에만 붙는 {onSuccess, onError} (useMutation 의 mutate)
        checkIn: checkInMutation.mutate,
        isPending: checkInMutation.isPending,
    };
}
