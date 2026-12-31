import {useMutation, useQueryClient} from "@tanstack/react-query";
import {useRouter} from "next/navigation";
import useAuth from "@/hooks/useAuth";
import {growthQueryKey} from "@/hooks/useGrowthQuery";
import {pointSummaryQueryKey} from "@/hooks/usePointSummaryQuery";
import {todayWorkoutQueryKey} from "@/hooks/useTodayWorkoutQuery";
import checkInsApi from "@/lib/api/checkInsApi";
import {BACKGROUND_REQUEST_CONFIG, CHECK_IN_NO_MEMBERSHIP_MESSAGE, CHECK_IN_PATH} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {isNetworkOrServerError, isRejectedWith} from "@/lib/util/utils";

const QR_MISMATCH_MESSAGE = '지금 헬스장의 체크인 QR 코드가 아닙니다.';

// 서버가 이 문구로 거절하면 알림 대신 시안의 창을 띄운다. cancel 은 왼쪽, confirm 은 오른쪽 버튼이 가는 곳 (바깥을 눌러 닫으면 어디도 안 간다)
const REJECTION_DIALOGS = {
    '오늘은 이미 체크인했습니다.': {
        title: '오늘은 이미 출석했어요', description: '오늘 출석 보상은 이미 받았어요.\n운동 시간은 추가로 기록할 수 있어요.',
        cancelLabel: '기록 보기', cancelPath: CHECK_IN_PATH, confirmLabel: '운동 시작', confirmPath: '/home',
    },
    '휴회 중에는 체크인할 수 없어요. 휴회를 해제하면 바로 이용할 수 있어요.': {
        title: '회원권이 일시 정지 상태예요', description: '휴회 중에는 체크인할 수 없어요.\n휴회를 해제하면 바로 이용할 수 있어요.',
        cancelLabel: '센터에 문의', cancelPath: '/mypage/inquiry', confirmLabel: '회원권 확인', confirmPath: '/mypage/membership',
    },
    [QR_MISMATCH_MESSAGE]: {
        title: '선택한 센터가 달라요', description: '지금 헬스장의 체크인 QR 코드가 아니에요.\n방문한 지점으로 바꾼 뒤 다시 시도해 주세요.',
        cancelLabel: '닫기', confirmLabel: '센터 변경', confirmPath: '/mypage',
    },
};

// 연결이 끊기거나 서버가 실패해 출석이 됐는지 알 수 없을 때 (연결 오류 화면 대신 이 창을 띄운다: skipErrorPage)
const UNKNOWN_RESULT_DIALOG = {
    title: '출석 기록을 확인해 주세요', description: '출석 처리 중 연결이 끊겼어요.\n최근 출석에 오늘 날짜가 있는지 확인해 주세요.',
    cancelLabel: null, confirmLabel: '기록 보기', confirmPath: CHECK_IN_PATH,
};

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
    const router = useRouter();
    const {user} = useAuth();
    // 화면 뒤에서 보내는 비콘 체크인은 창을 띄우지 않는다
    const isBackground = requestConfig === BACKGROUND_REQUEST_CONFIG;

    const showRejection = async ({cancelPath, confirmPath, ...dialog}) => {
        const isConfirmed = await showConfirm({...dialog});
        const path = isConfirmed === true ? confirmPath : isConfirmed === false ? cancelPath : undefined;
        if (path !== undefined) router.push(path);
    };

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
        mutationFn: (params) => checkInsApi.store(params, {...requestConfig, skipAlertMessages: [CHECK_IN_NO_MEMBERSHIP_MESSAGE, ...Object.keys(REJECTION_DIALOGS)], skipErrorPage: true}).then(response => response.data.data),
        onSuccess: (checkIn) => {
            onCheckedIn(checkIn);
            return invalidateCheckIns();
        },
        onError: (error) => {
            if (isRejectedWith(error, CHECK_IN_NO_MEMBERSHIP_MESSAGE)) onNoMembership();
            if (isBackground) return;
            const message = Object.keys(REJECTION_DIALOGS).find(rejected => isRejectedWith(error, rejected));
            if (message === QR_MISMATCH_MESSAGE && user?.center?.name)
                showRejection({...REJECTION_DIALOGS[message], description: `현재 선택한 센터는 ${user.center.name}이에요.\n방문한 지점으로 변경한 후 다시 시도해 주세요.`});
            else if (message !== undefined) showRejection(REJECTION_DIALOGS[message]);
            else if (isNetworkOrServerError(error)) showRejection(UNKNOWN_RESULT_DIALOG);
        },
    });

    return {
        // params: 비콘 {beacon_uuid, beacon_major, beacon_minor, beacon_rssi} 또는 QR {check_in_code}. 두 번째 인자는 그 요청에만 붙는 {onSuccess, onError} (useMutation 의 mutate)
        checkIn: checkInMutation.mutate,
        isPending: checkInMutation.isPending,
    };
}
