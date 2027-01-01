'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import ownerCenterTransfersApi from "@/lib/api/owner/ownerCenterTransfersApi";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {addHyphen} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    modalFieldLabelClassName,
    modalInputClassName,
    modalSaveButtonClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

/*
 * 같은 사업자 안의 지점 대표 이관. Figma 대표 계정 / 지점 이관·자료실 (2186-49235)의 대표자 변경 카드와 지점별 이관 내역 표다
 * 시안에 있어도 서버에 없는 것은 그리지 않았다: 사업자 변경(본사 검토, 개인정보 이전), 대표 탈퇴 전 확인, 지점별 업무 확인
 * 설정 헬스장 정보에는 요청 칸과 기록을 두고, 요금 결제 화면(receivedOnly)에는 받은 요청만 둔다. 이용이 끝난 지점은 기록도 둔다
 *   (받는 대표의 지점이 결제 전이면 다른 화면은 열리지 않는다. OwnerUsageGuard)
 */
const statusLabels = {REQUESTED: '새 대표 확인 중', ACCEPTED: '이관 완료', DECLINED: '거절', CANCELED: '취소'};
const queryKey = ['owner', 'center-transfers'];
const cardNotice = '지점을 넘기면 지금 등록된 카드의 자동결제가 해제되고, 받는 대표가 카드를 등록해야 해요.';

// 지점, 이전 대표, 새 대표, 날짜, 상태
const columnsClassName = 'grid min-w-[640px] grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.4fr)] items-center gap-[10px] px-[16px]';
const fieldBoxClassName = 'mt-[8px] flex min-h-[44px] items-center rounded-[12px] border px-[14px] font-semibold break-all';

export default function CenterTransferCard({receivedOnly = false, className = ''}) {
    const titleId = useId();
    const contactId = useId();
    const queryClient = useQueryClient();
    const {user, updateUser, refreshUser} = useAuth('owner');
    const {data: center} = useOwnerCenterQuery();
    const [contact, setContact] = useState('');
    const {data: transfers = []} = useQuery({queryKey, queryFn: () => ownerCenterTransfersApi.index({}, {skipAlert: true}).then(response => response.data.data)});

    const refresh = () => queryClient.invalidateQueries({queryKey});

    const requestMutation = useMutation({
        mutationFn: (values) => ownerCenterTransfersApi.store(values),
        onSuccess: () => setContact(''),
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

    const received = transfers.filter(transfer => transfer.status === 'REQUESTED' && transfer.is_received === 1);
    // 받는 화면(요금 결제)에는 답할 요청만 둔다. 이용이 끝난 지점은 설정 화면이 열리지 않아, 보낸 요청의 취소와 내역도 여기서 한다
    const rows = receivedOnly && center?.is_usable !== 0 ? received : transfers;
    const isBusy = requestMutation.isPending || closeMutation.isPending || acceptMutation.isPending;

    if (receivedOnly && rows.length === 0) return null;

    const request = async (event) => {
        event.preventDefault();
        // 확인창에 보인 지점과 휴대폰 번호를 그대로 보낸다 (서버가 지금 지점과 다르면 거절한다)
        const values = {center_id: center.id, contact};
        const isConfirmed = await showConfirm({
            title: `${center.name}의 대표를 바꿀까요?`,
            description: `${addHyphen(values.contact)} 대표가 확인하면 지금 계정은 이 지점의 회원, 결제, 수업 자료를 볼 수 없어요. 이 지점의 헬스장 코드로는 새 대표만 로그인하고, 다른 지점이 없으면 지금 계정은 로그인할 수 없게 돼요. ${cardNotice}`,
            confirmLabel: '이관 신청',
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

    return (
        <div id="center-transfer" className={`flex flex-col gap-[20px] ${className}`}>
            {!receivedOnly && (
                <section aria-labelledby={titleId} className={`max-w-[560px] p-[24px] ${settingsCardClassName}`}>
                    <h2 id={titleId} className={settingsCardTitleClassName}>대표자 변경</h2>
                    <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>
                        같은 사업자 안에서 대표가 바뀔 때 써요. 새 대표는 같은 사업자번호의 지점을 가진 대표 계정이 있어야 해요.
                    </p>
                    <form onSubmit={request} className="mt-[20px] flex flex-col gap-[16px]">
                        <div>
                            <span className={modalFieldLabelClassName}>이관할 지점</span>
                            <p className={`${fieldBoxClassName} ${bodySmallClassName} ${borderColorClassName} ${primaryTextClassName}`}>{center?.name}</p>
                        </div>
                        <div>
                            <span className={modalFieldLabelClassName}>현재 사업자</span>
                            <p className={`${fieldBoxClassName} ${bodySmallClassName} ${borderColorClassName} ${primaryTextClassName}`}>{center && `${addHyphen(center.business_number, true)} / ${user?.name ?? ''}`}</p>
                        </div>
                        <div>
                            <label htmlFor={contactId} className={modalFieldLabelClassName}>새 대표자</label>
                            <input id={contactId} type="tel" inputMode="numeric" required pattern="01[0-9]{8,9}" value={contact} onChange={event => setContact(event.target.value.replace(/\D/g, '').slice(0, 11))} placeholder="새 대표의 휴대폰 번호" className={`mt-[8px] px-[14px] ${modalInputClassName}`}/>
                        </div>
                        <p className={`rounded-[14px] bg-[rgba(15,23,42,0.03)] px-[18px] py-[14px] break-keep dark:bg-[rgba(255,255,255,0.04)] ${bodySmallClassName} ${secondaryTextClassName}`}>
                            새 대표가 확인하면 권한이 넘어가요.<br/>사업자가 바뀌는 경우는 프로티에 문의해주세요.
                        </p>
                        <button type="submit" disabled={isBusy || center === undefined} className={`${modalSaveButtonClassName} w-full`}>이관 신청</button>
                    </form>
                </section>
            )}

            {rows.length > 0 && (
                <section aria-labelledby={`${titleId}-history`} className={`p-[24px] ${settingsCardClassName}`}>
                    <h2 id={`${titleId}-history`} className={settingsCardTitleClassName}>대표자 이관 신청</h2>
                    <div className="mt-[16px] overflow-x-auto">
                        <div role="table" aria-label="지점별 이관 내역" className="min-w-[640px]">
                            <div role="row" className={`${columnsClassName} h-[44px] rounded-[10px] bg-[rgba(15,23,42,0.03)] dark:bg-[rgba(255,255,255,0.04)]`}>
                                {['지점', '이전 대표', '새 대표', '날짜', '상태'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                            </div>
                            {rows.map(transfer => {
                                const isPending = transfer.status === 'REQUESTED';

                                return (
                                    <div key={transfer.id} role="row" className={`${columnsClassName} min-h-[56px] border-b py-[8px] last:border-b-0 ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`}>
                                        <span role="cell" className="truncate font-bold">{transfer.center_name}</span>
                                        <span role="cell" className="truncate">{transfer.from_name}</span>
                                        <span role="cell" className="min-w-0 break-all">{transfer.to_name}<span className={`block ${secondaryTextClassName}`}>{transfer.to_contact}</span></span>
                                        <span role="cell" className={secondaryTextClassName}>{isPending ? transfer.requested_at : transfer.responded_at}</span>
                                        <span role="cell" className="flex flex-wrap items-center gap-[8px]">
                                            {isPending && transfer.is_received === 1 ? (
                                                <>
                                                    <button type="button" onClick={() => accept(transfer)} disabled={isBusy} className={settingsCardButtonClassName}>이관받기</button>
                                                    <button type="button" onClick={() => closeMutation.mutate(transfer.id)} disabled={isBusy} className={settingsCardButtonClassName}>거절</button>
                                                </>
                                            ) : (
                                                <>
                                                    <span className={`font-semibold ${isPending ? brandTextClassName : ''}`}>{statusLabels[transfer.status]}</span>
                                                    {isPending && <button type="button" onClick={() => closeMutation.mutate(transfer.id)} disabled={isBusy} className={settingsCardButtonClassName}>요청 취소</button>}
                                                </>
                                            )}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <p className={`mt-[16px] rounded-[14px] bg-[rgba(15,23,42,0.03)] px-[18px] py-[14px] break-keep dark:bg-[rgba(255,255,255,0.04)] ${bodySmallClassName} ${secondaryTextClassName}`}>
                        이관이 완료되면 해당 지점의 관리 권한이 새 대표에게 넘어가요. 다른 지점의 권한은 유지돼요.
                    </p>
                </section>
            )}
        </div>
    );
}
