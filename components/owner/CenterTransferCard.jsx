'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import ownerCenterTransfersApi from "@/lib/api/owner/ownerCenterTransfersApi";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {
    bodySmallClassName,
    modalInputClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
} from "@/components/owner/ownerClassNames";

/*
 * 같은 사업자 안의 지점 대표 이관. Figma 에 시안이 없는 예비 화면이다
 * 설정 헬스장 정보에는 요청 칸과 기록을 두고, 요금 결제 화면(receivedOnly)에는 받은 요청만 둔다
 *   (받는 대표의 지점이 결제 전이면 다른 화면은 열리지 않는다. OwnerUsageGuard)
 */
const statusLabels = {REQUESTED: '확인 대기', ACCEPTED: '이관 완료', DECLINED: '거절', CANCELED: '취소'};
const queryKey = ['owner', 'center-transfers'];
const cardNotice = '지점을 넘기면 지금 등록된 카드의 자동결제가 해제되고, 받는 대표가 카드를 등록해야 해요.';

export default function CenterTransferCard({receivedOnly = false, className = ''}) {
    const titleId = useId();
    const emailId = useId();
    const queryClient = useQueryClient();
    const {updateUser, refreshUser} = useAuth('owner');
    const {data: center} = useOwnerCenterQuery();
    const [email, setEmail] = useState('');
    const {data: transfers = []} = useQuery({queryKey, queryFn: () => ownerCenterTransfersApi.index({}, {skipAlert: true}).then(response => response.data.data)});

    const refresh = () => queryClient.invalidateQueries({queryKey});

    const requestMutation = useMutation({
        mutationFn: (values) => ownerCenterTransfersApi.store(values),
        onSuccess: () => setEmail(''),
        onSettled: refresh,
        // 다른 탭에서 지점을 바꿔 거절된 경우 화면의 지점도 다시 받는다
        onError: () => queryClient.invalidateQueries({queryKey: ['owner']}),
    });
    const closeMutation = useMutation({mutationFn: (id) => ownerCenterTransfersApi.close(id), onSettled: refresh});
    // 옮겨 받은 지점을 지금 지점으로 고르고 대표 웹 값을 다시 받는다 (OwnerGymSwitchMenu 의 지점 바꾸기와 같다)
    const acceptMutation = useMutation({
        mutationFn: async (transfer) => {
            await ownerCenterTransfersApi.accept(transfer.id);
            try {
                const response = await ownerCentersApi.select(transfer.center_id, {}, {skipAlert: true});
                updateUser(response.data.data);
            } catch {
                // 이관은 이미 끝났다. 지점 번호를 먼저 바꾸고 내 정보를 받는다 (그냥 받으면 이전 지점 헤더를 따라 이전 지점이 온다)
                updateUser({center_id: transfer.center_id});
                await refreshUser().catch(() => {});
            }
        },
        onSuccess: async () => {
            await queryClient.resetQueries({queryKey: ['owner']});
            showAlert({title: '지점을 이관받았어요', description: '이용요금을 결제할 카드를 등록해 주세요.'});
        },
        onError: refresh,
    });

    const pending = transfers.filter(transfer => transfer.status === 'REQUESTED');
    const received = pending.filter(transfer => transfer.is_received === 1);
    const sent = pending.filter(transfer => transfer.is_received !== 1);
    const history = transfers.filter(transfer => transfer.status !== 'REQUESTED');
    const isBusy = requestMutation.isPending || closeMutation.isPending || acceptMutation.isPending;

    if (receivedOnly && received.length === 0) return null;

    const request = async (event) => {
        event.preventDefault();
        // 확인창에 보인 지점과 이메일을 그대로 보낸다 (서버가 지금 지점과 다르면 거절한다)
        const values = {center_id: center.id, email: email.trim()};
        const isConfirmed = await showConfirm({
            title: `${center.name}의 대표를 바꿀까요?`,
            description: `${values.email} 대표가 확인하면 지금 계정은 이 지점의 회원, 결제, 수업 자료를 볼 수 없어요. 이 지점의 헬스장 코드로는 새 대표만 로그인하고, 다른 지점이 없으면 지금 계정은 로그인할 수 없게 돼요. ${cardNotice}`,
            confirmLabel: '이관 요청',
            isDestructive: true,
        });

        if (isConfirmed) requestMutation.mutate(values);
    };

    const accept = async (transfer) => {
        const isConfirmed = await showConfirm({
            title: `${transfer.center_name}, 이관받을까요?`,
            description: `확인하면 ${transfer.from_name} 대표의 권한이 바로 끝나고 지점 관리가 지금 계정으로 옮겨져요. ${cardNotice}`,
            confirmLabel: '이관받기',
        });

        if (isConfirmed) acceptMutation.mutate(transfer);
    };

    const rowClassName = `flex flex-wrap items-center justify-between gap-[8px] ${bodySmallClassName} ${primaryTextClassName}`;

    return (
        <section aria-labelledby={titleId} className={`p-[24px] ${settingsCardClassName} ${className}`}>
            <h2 id={titleId} className={settingsCardTitleClassName}>대표 변경</h2>
            <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                같은 사업자 안에서 대표가 바뀔 때 써요. 새 대표는 같은 사업자번호의 지점을 가진 대표 계정이 있어야 해요. 사업자가 바뀌는 경우는 프로티에 문의해주세요.
            </p>

            {received.map(transfer => (
                <div key={transfer.id} className={`mt-[16px] ${rowClassName}`}>
                    <span className="min-w-0 font-semibold break-keep">{transfer.from_name} 대표가 {transfer.center_name} 이관을 요청했어요</span>
                    <span className="flex gap-[8px]">
                        <button type="button" onClick={() => accept(transfer)} disabled={isBusy} className={settingsCardButtonClassName}>이관받기</button>
                        <button type="button" onClick={() => closeMutation.mutate(transfer.id)} disabled={isBusy} className={settingsCardButtonClassName}>거절</button>
                    </span>
                </div>
            ))}

            {!receivedOnly && sent.map(transfer => (
                <div key={transfer.id} className={`mt-[16px] ${rowClassName}`}>
                    <span className="min-w-0 font-semibold break-all">{transfer.center_name}: {transfer.to_name}({transfer.to_email}) 대표의 확인을 기다리고 있어요</span>
                    <button type="button" onClick={() => closeMutation.mutate(transfer.id)} disabled={isBusy} className={settingsCardButtonClassName}>요청 취소</button>
                </div>
            ))}

            {!receivedOnly && (
                <form onSubmit={request} className="mt-[16px] flex flex-wrap items-center gap-[8px]">
                    <label htmlFor={emailId} className="sr-only">새 대표 이메일</label>
                    <input id={emailId} type="email" required maxLength={255} value={email} onChange={event => setEmail(event.target.value)} placeholder="새 대표의 로그인 이메일" className={`px-[11.863px] ${modalInputClassName} max-w-[320px]`}/>
                    <button type="submit" disabled={isBusy || center === undefined} className={settingsCardButtonClassName}>이관 요청</button>
                </form>
            )}

            {!receivedOnly && history.length > 0 && (
                <ul className={`mt-[16px] flex flex-col gap-[4px] ${bodySmallClassName} ${secondaryTextClassName}`}>
                    {history.map(transfer => (
                        <li key={transfer.id}>{transfer.responded_at} · {transfer.center_name} · {transfer.from_name} → {transfer.to_name} · {statusLabels[transfer.status]}</li>
                    ))}
                </ul>
            )}
        </section>
    );
}
