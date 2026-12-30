import {showAlert, showConfirm} from "@/lib/util/dialog";

// 회원앱 예약·상담에서 서버가 막은 이유를 시안 상태 창(1836:26117, 1836:26383)의 문구로 보여 준다. 열쇠는 서버 문구 그대로다
const inquiry = {label: '센터에 문의', href: '/mypage/inquiry'};
// '../booking' 은 예약 일정 화면에서 수업 선택 화면이다
const otherProduct = label => ({cancelLabel: null, action: {label, href: '../booking'}});
const slotTaken = {title: '예약 가능한 시간이 바뀌었어요', description: '선택한 시간이 마감됐어요.\n새 시간표에서 다른 시간을 골라 주세요.', confirmLabel: '시간표 보기', cancelLabel: null};

const memberRejections = {
    '이미 신청된 시간입니다. 다른 시간을 골라 주세요.': slotTaken,
    '예약할 수 없는 시간입니다. 다른 시간을 골라 주세요.': slotTaken,
    '같은 시간에 신청한 예약이 있습니다.': {title: '같은 시간에 예약이 있어요', description: '예약 시간을 변경하거나 다른 시간을 골라 주세요.', confirmLabel: '다른 시간 선택', cancel: {label: '예약 확인', href: '/pt/requests'}},
    '남은 횟수가 없습니다.': {title: '남은 PT가 없어요', description: '보유한 이용권을 모두 사용했어요.\n다른 상품을 선택해 주세요.', ...otherProduct('다른 상품 보기')},
    '무료 체험은 한 번만 신청할 수 있습니다.': {title: '이미 체험 수업을 받았어요', description: '무료 체험은 한 번만 이용할 수 있어요.\n다른 상품으로 예약해 주세요.', ...otherProduct('상품 다시 선택')},
    '상담 시간이 아닙니다.': {title: '선택한 시간은 마감됐어요', description: '이 시간에는 센터 상담이 어려워요.\n다른 시간으로 신청해 주세요.', cancelLabel: null, confirmLabel: '시간 다시 선택'},
    '이용권 기간 밖의 날짜입니다.': {title: '이용 기간이 지난 수업이에요', description: '이용권 만료일 안에서\n수업 날짜를 골라 주세요.', confirmLabel: '날짜 다시 선택', cancel: {label: '이용권 보기', href: '/mypage/membership'}},
    '예약 후 24시간이 지나 바꿀 수 없습니다.': {title: '변경 가능 시간이 지났어요', description: '예약 후 24시간이 지나 변경할 수 없어요.\n도움이 필요하면 센터에 문의해 주세요.', action: inquiry},
    '예약 변경은 한 번만 할 수 있습니다.': {title: '이미 한 번 변경한 예약이에요', description: '일정은 예약마다 한 번만 바꿀 수 있어요.\n추가 변경은 센터에 문의해 주세요.', action: inquiry},
    '취소 마감이 지나 취소할 수 없습니다.': {title: '앱에서 취소할 수 없어요', description: '센터에서 정한 취소 가능 시간이 지났어요.\n예약 변경이나 취소는 센터에 문의해 주세요.', cancel: {label: '예약 확인', href: '/pt/requests'}, action: inquiry},
    // 앱 결제 (Figma 1836:39545, 39556, 39567). '../booking' 은 예약 일정 화면에서 수업 선택 화면이다
    '상품 가격이 바뀌었습니다. 다시 예약해주세요.': {title: '결제 금액이 바뀌었어요', description: '트레이너의 수업 가격이 변경됐어요.\n새 가격을 확인한 후 결제해 주세요.', cancelLabel: '취소', action: {label: '가격 확인', href: '../booking'}},
    '예약할 수 없는 상품입니다.': {title: '더 이상 판매하지 않는 상품이에요', description: '이 상품은 결제할 수 없어요.\n다른 수업을 선택해 주세요.', cancelLabel: null, action: {label: '상품 다시 선택', href: '../booking'}},
    '결제하지 않고 신청하는 상품입니다.': {title: '현장에서 결제해 주세요', description: '이 센터에서는 현재 앱 결제를 받지 않아요.\n이용할 상품과 결제 방식을 다시 확인해 주세요.', action: {label: '상품 확인', href: '../booking'}},
    '이 헬스장의 트레이너가 아닙니다.': {title: '프로필을 볼 수 없어요', description: '센터에 등록된 다른 트레이너를 찾아보세요.', cancelLabel: null, action: {label: '트레이너 목록', href: '/trainers'}},
};

// 서버 문구를 알림으로 띄운다. 시안 문구가 있으면 그것으로 바꾼다
export const showRejection = (message, isMember) => {
    const copy = isMember ? memberRejections[message] : undefined;

    if (!copy) return showAlert({title: message});
    const {title, description, action, cancel} = copy;
    const confirmLabel = action?.label ?? copy.confirmLabel;
    if (!confirmLabel) return showAlert({title, description});

    return showConfirm({title, description, confirmLabel, cancelLabel: cancel?.label ?? copy.cancelLabel})
        .then(answer => {
            const href = answer === true ? action?.href : answer === false ? cancel?.href : undefined;
            if (href) window.location.assign(href);
        });
};
