'use client';

import {useEffect, useRef, useState} from "react";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import CenterAgreementModal from "@/components/app/CenterAgreementModal";
import ConfirmModal from "@/components/app/ConfirmModal";
import {StateModal} from "@/components/app/FlowScreen";
import useAuth from "@/hooks/useAuth";
import useConsentMutation from "@/hooks/useConsentMutation";
import useSelectCenterMutation from "@/hooks/useSelectCenterMutation";
import centersApi from "@/lib/api/centersApi";
import consentRecordsApi from "@/lib/api/consentRecordsApi";
import {showAlert} from "@/lib/util/dialog";

// 회원의 지점별 동의 창: 철회 확인·완료, 다시 연결(Figma '센터 등록 / 철회 후 재연결'), 바뀐 동의서 재동의.
// action: {type: 'withdraw' | 'reconnect' | 'reagree', centerId, centerName}
export default function ConsentCenterDialogs({action, onClose}) {
    const {type, centerId, centerName} = action;
    const {refreshUser} = useAuth();
    const queryClient = useQueryClient();
    const [isReading, setIsReading] = useState(type === 'reagree');

    // 철회하면 지금 센터가 바뀌거나 비므로 저장된 내 정보를 다시 받는다. 창이 사라질 때 해야 센터 선택 화면으로 옮겨도 완료 창이 먼저 보이고,
    // 뒤로가기나 내역 조회 실패로 창이 사라져도 빠지지 않는다
    const isWithdrawn = useRef(false);
    const isGone = useRef(false);
    const refreshAfterWithdraw = () => refreshUser().then(() => queryClient.invalidateQueries({predicate: query => query.queryKey[0] !== 'centers'}));
    useEffect(() => {
        isGone.current = false;
        return () => {
            isGone.current = true;
            if (isWithdrawn.current) refreshAfterWithdraw();
        };
    // 창이 사라질 때 한 번만 한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const withdraw = useConsentMutation(() => consentRecordsApi.withdraw(centerId), () => {
        isWithdrawn.current = true;
        if (isGone.current) return refreshAfterWithdraw();
        return queryClient.invalidateQueries({queryKey: ['consent-records']});
    });
    const reagree = useConsentMutation(() => consentRecordsApi.reagree({documents: ['CENTER_THIRD_PARTY'], center_id: centerId}), () => {
        queryClient.invalidateQueries({queryKey: ['consent-records']});
        onClose();
    });
    // 거절 문구(403, 422)는 axiosInstance 가 알리고, 연결 끊김과 서버 오류는 여기서 알린다. 창은 남아 다시 누르거나 닫을 수 있다
    const reconnect = useSelectCenterMutation(onClose, {skipErrorPage: true}, {
        networkMode: 'always',
        onError: (error) => {
            if (error.response && error.response.status < 500 && error.response.status !== 404) return;
            showAlert({title: '다시 연결하지 못했어요', description: '연결 상태를 확인하고 다시 시도해 주세요.'});
        },
    });

    const center = useQuery({
        queryKey: ['centers', 'consent', centerId],
        queryFn: () => centersApi.show(centerId, {}, {skipErrorPage: true}).then(response => response.data.data),
        enabled: isReading,
        networkMode: 'always',
        retry: false,
    });

    useEffect(() => {
        if (!center.isError) return;
        showAlert({title: '지점 정보를 불러오지 못했어요', description: '잠시 뒤 다시 시도해 주세요.'});
        onClose();
    // 실패했을 때 한 번만 알린다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [center.isError]);

    if (type === 'withdraw') {
        return withdraw.isSuccess ? (
            <StateModal isOpen onClose={onClose} title="철회 완료" confirmLabel="확인" onConfirm={onClose}>
                {centerName} 개인정보 제공 동의를 철회했어요.
            </StateModal>
        ) : (
            <ConfirmModal
                isOpen
                onClose={withdraw.isPending ? () => {} : onClose}
                title={<><span className="wrap-anywhere">{centerName}</span> 동의를 철회할까요?</>}
                description={'이 지점과의 연결이 바로 끊겨 이용권 조회, 예약, 출석을 할 수 없어요.\n이 지점의 PT 건강정보는 삭제돼요. 다른 이용 기록은 지워지지 않고, 이미 맺은 계약은 자동으로 해지되지 않아요.'}
                cancelLabel="취소"
                onCancel={withdraw.isPending ? () => {} : onClose}
                confirmLabel="철회하기"
                onConfirm={() => withdraw.mutate()}
                isConfirmDisabled={withdraw.isPending}
                isDestructive
            />
        );
    }

    if (!isReading) {
        return (
            <ConfirmModal
                isOpen
                onClose={onClose}
                title="헬스장에 다시 연결할까요?"
                description={`${centerName}에 다시 연결하려면 개인정보 제공 내용을 확인하고 동의해 주세요.`}
                cancelLabel="취소"
                onCancel={onClose}
                confirmLabel="동의서 보기"
                onConfirm={() => setIsReading(true)}
            />
        );
    }

    if (!center.data) return null;

    const isAgreePending = type === 'reagree' ? reagree.isPending : reconnect.isPending || reconnect.isSuccess;

    return (
        <CenterAgreementModal
            isOpen
            onClose={isAgreePending ? () => {} : onClose}
            centerName={center.data.name}
            centerAddress={center.data.address}
            centerContact={center.data.contact}
            onAgree={() => (type === 'reagree' ? reagree.mutate() : reconnect.mutate({center_id: centerId, agrees: {third_party: true}}))}
            isAgreePending={isAgreePending}
            confirmLabel={type === 'reagree' ? '동의하기' : null}
            isReagree={type === 'reagree'}
        />
    );
}
