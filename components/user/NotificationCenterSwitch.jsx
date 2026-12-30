'use client';

import {useEffect, useState} from "react";
import {parseAsInteger, useQueryState} from "nuqs";
import ConfirmModal from "@/components/app/ConfirmModal";
import useAuth from "@/hooks/useAuth";
import useInquiryCentersQuery from "@/hooks/useInquiryCentersQuery";
import useSelectCenterMutation from "@/hooks/useSelectCenterMutation";
import {getDirectionParticle} from "@/lib/util/utils";

const notifiedCenterParser = parseAsInteger.withOptions({history: 'replace', scroll: false});

const subjectDescriptions = {
    point: (centerName) => `${centerName} 포인트 알림이에요. 포인트는 적립한 헬스장에서만 볼 수 있어요.`,
    coupon: (centerName) => `${centerName} 쿠폰 알림이에요. 쿠폰은 받은 헬스장에서만 볼 수 있어요.`,
};

export default function NotificationCenterSwitch({subject}) {
    const {user: me} = useAuth();
    const [notifiedCenterId, setNotifiedCenterId] = useQueryState('center_id', notifiedCenterParser);
    const [askedCenterId, setAskedCenterId] = useState(null);
    const [isAsking, setIsAsking] = useState(false);

    useEffect(() => {
        if (notifiedCenterId === null) return;

        setAskedCenterId(notifiedCenterId);
        setIsAsking(true);
        setNotifiedCenterId(null);
    }, [notifiedCenterId, setNotifiedCenterId]);

    const isOtherCenterAsked = isAsking && askedCenterId !== me.center_id;
    const {data: centers} = useInquiryCentersQuery(null, {enabled: isOtherCenterAsked});
    const askedCenter = centers === undefined ? undefined : centers.find(center => center.id === askedCenterId);

    const selectMutation = useSelectCenterMutation(() => setIsAsking(false));
    const close = () => {
        if (!selectMutation.isPending) setIsAsking(false);
    };

    const centerName = askedCenter === undefined ? '' : askedCenter.name;

    return (
        <ConfirmModal
            isOpen={isOtherCenterAsked && askedCenter !== undefined}
            onClose={close}
            title={`헬스장을 ${centerName}${getDirectionParticle(centerName)} 바꿀까요?`}
            description={subjectDescriptions[subject](centerName)}
            confirmLabel="변경하기"
            onConfirm={() => selectMutation.mutate({center_id: askedCenterId})}
            isConfirmDisabled={selectMutation.isPending}
            cancelLabel="닫기"
            onCancel={close}
            isPlain
        />
    );
}
