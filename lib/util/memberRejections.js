import {showAlert, showConfirm} from "@/lib/util/dialog";

// 회원앱 예약·상담에서 서버가 막은 이유를 시안 상태 창(1836:26117, 1836:26383)의 문구로 보여 준다. 열쇠는 서버 문구 그대로다
const inquiry = {label: '센터에 문의', href: '/mypage/inquiry'};
const slotTaken = {title: '예약 가능한 시간이 바뀌었어요', description: '선택한 시간이 마감됐어요.\n다른 시간을 골라 주세요.'};

const memberRejections = {
    '이미 신청된 시간입니다. 다른 시간을 골라 주세요.': slotTaken,
    '예약할 수 없는 시간입니다. 다른 시간을 골라 주세요.': slotTaken,
    '같은 시간에 신청한 예약이 있습니다.': {title: '같은 시간에 예약이 있어요', description: '예약 시간을 변경하거나 다른 시간을 골라 주세요.'},
    '남은 횟수가 없습니다.': {title: '남은 PT가 없어요', description: '보유한 이용권을 모두 사용했어요.\n다른 상품을 선택해 주세요.'},
    '무료 체험은 한 번만 신청할 수 있습니다.': {title: '이미 체험 수업을 받았어요', description: '무료 체험은 한 번만 이용할 수 있어요.\n다른 상품으로 예약해 주세요.'},
    '상담 시간이 아닙니다.': {title: '선택한 시간은 마감됐어요', description: '이 시간에는 센터 상담이 어려워요.\n다른 시간으로 신청해 주세요.'},
    '예약 후 24시간이 지나 바꿀 수 없습니다.': {title: '변경 가능 시간이 지났어요', description: '예약 후 24시간이 지나 변경할 수 없어요.\n도움이 필요하면 센터에 문의해 주세요.', action: inquiry},
    '예약 변경은 한 번만 할 수 있습니다.': {title: '이미 한 번 변경한 예약이에요', description: '일정은 예약마다 한 번만 바꿀 수 있어요.\n추가 변경은 센터에 문의해 주세요.', action: inquiry},
    '취소 마감이 지나 취소할 수 없습니다.': {title: '앱에서 취소할 수 없어요', description: '센터에서 정한 취소 가능 시간이 지났어요.\n예약 변경이나 취소는 센터에 문의해 주세요.', action: inquiry},
    '이 헬스장의 트레이너가 아닙니다.': {title: '프로필을 볼 수 없어요', description: '센터에 등록된 다른 트레이너를 찾아보세요.', action: {label: '트레이너 목록', href: '/trainers'}},
};

// 서버 문구를 알림으로 띄운다. 시안 문구가 있으면 그것으로 바꾼다
export const showRejection = (message, isMember) => {
    const copy = isMember ? memberRejections[message] : undefined;

    if (!copy) return showAlert({title: message});
    if (!copy.action) return showAlert({title: copy.title, description: copy.description});

    return showConfirm({title: copy.title, description: copy.description, confirmLabel: copy.action.label})
        .then(isConfirmed => isConfirmed && window.location.assign(copy.action.href));
};
