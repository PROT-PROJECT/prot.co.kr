import {SubscriptionStatus} from "@/enums/statuses";

// 센터 화면과 센터 계약 화면이 같이 쓰는 이용요금 확인 문구

// 매달 결제하고 있는 센터인지 (백엔드 CenterSubscription::isPaying)
export const isPaying = subscription => subscription.is_exempt === 0 && [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE, SubscriptionStatus.CANCEL_RESERVED].includes(subscription.status);

// 저장하기 전에 묻는 확인. 결제 없이 이용을 끄면 이용이 멈추고, 켜면 등록된 카드가 삭제되고 결제하고 있는 센터는 구독도 끝나서 묻는다
export const getSaveConfirm = (center, {is_exempt: isExempt, monthly_price: monthlyPrice}) => {
    const {subscription} = center;

    if (isExempt === (subscription.is_exempt === 1)) return null;

    if (!isExempt) {
        return {
            title: `${center.name} 센터의 결제 없이 이용을 끌까요?`,
            description: `대표가 이용요금을 결제할 때까지 대표, 트레이너, 회원 모두 이 센터를 이용할 수 없어요.${monthlyPrice === '' ? ' 월 이용요금을 입력하지 않아서 대표가 결제할 수도 없어요.' : ''}`,
            isDestructive: true,
        };
    }

    // 첫 결제가 거절되어 카드만 남은 도입 대기 센터도 카드가 삭제된다
    if (!isPaying(subscription)) {
        return subscription.card_number === null ? null : {
            title: `${center.name} 센터를 결제 없이 이용으로 변경할까요?`,
            description: '대표가 등록한 카드가 삭제돼요. 나중에 다시 결제를 받으려면 대표가 카드를 새로 등록해야 해요.',
            isDestructive: true,
        };
    }

    return {
        title: `${center.name} 센터를 결제 없이 이용으로 변경할까요?`,
        description: `지금 구독이 끝나고 등록된 카드가 삭제돼요. 이미 결제한 이용요금은 환불되지 않고, 나중에 다시 결제를 받으려면 대표가 카드를 새로 등록해야 해요.${subscription.status === SubscriptionStatus.CANCEL_RESERVED ? ' 해지가 취소되고 회원과 트레이너에게 계속 이용한다고 안내돼요.' : ''}`,
        isDestructive: true,
    };
};
