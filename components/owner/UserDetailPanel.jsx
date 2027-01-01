'use client';

import {useId, useState} from "react";
import Link from "next/link";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {RegisterModal} from "@/components/owner/MembershipPauseModals";
import OwnerContractList from "@/components/owner/OwnerContracts";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import SidePanel from "@/components/owner/SidePanel";
import {badgeClassName, cardClassName, cardTitleClassName, secondaryButtonClassName} from "@/components/owner/TrainerDetailPanel";
import {detailPanelBodyClassName, detailPanelClassName} from "@/components/owner/TrainerUserDetailPanel";
import UserJournalPanels from "@/components/owner/UserJournalPanels";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {invalidateOwnerCenterUsers} from "@/hooks/useOwnerCenterUserSummaryQuery";
import {FormatUserStatus} from "@/enums/statuses";
import {bodySmallClassName, borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerMembershipPausesApi from "@/lib/api/owner/ownerMembershipPausesApi";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {countLabel, daysLabel, todayText} from "@/lib/util/pause";
import {showAlert} from "@/lib/util/dialog";
import {hasNoEnd} from "@/lib/util/ptPeriod";
import {formatDate, formatLastVisit} from "@/lib/util/utils";

// 회원 관리의 회원 상세 패널. Figma 28 / 회원과 문의 관리의 회원 상세 / 이용권과 출석 (2186-59324) 틀이다
// 값은 회원 표 행(GET /api/owner/center-users)에 오는 것을 쓰고, 휴회 가능 한도만 휴회 미리보기에 따로 묻는다. 회원권과 PT 이용권은 지금 쓰는 것 하나씩이다
// 출석 이력을 주는 대표 API 는 없어 '출석 및 휴회 이력'은 휴회 내역 화면으로 간다

const toDate = (date) => formatDate(date, '.');

// 010-••••-0931
const maskContact = contact => {
    const digits = String(contact ?? '').replace(/\D/g, '');
    return digits.length >= 10 ? `${digits.slice(0, 3)}-••••-${digits.slice(-4)}` : EMPTY_CELL_LABEL;
};

const rowsClassName = 'mt-[14px] flex flex-col gap-[9px]';

const Row = ({label, value, isWrapped = false}) => (
    <div className="flex justify-between gap-[12px]">
        <dt className={`min-w-0 font-normal wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</dt>
        <dd className={`${isWrapped ? 'min-w-0 wrap-anywhere' : 'flex-none'} text-right font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{value}</dd>
    </div>
);

export default function UserDetailPanel({isOpen, onClose, centerUser, onOpenMessage}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    const {data: center} = useOwnerCenterQuery();
    const [isPauseOpen, setIsPauseOpen] = useState(false);
    const [isJournalOpen, setIsJournalOpen] = useState(false);
    const membership = centerUser?.membership ?? null;
    const ptTicket = centerUser?.pt_ticket ?? null;

    // 휴회 가능 한도는 기간과 무관해 오늘 하루로 물어본다
    const limitsQuery = useQuery({
        queryKey: ['owner', 'membership-pauses', 'preview', centerUser?.id, 'limits'],
        queryFn: () => ownerMembershipPausesApi.preview({center_user_id: centerUser.id, started_on: todayText(), ended_on: todayText()}, {skipAlert: true, skipErrorPage: true}).then(response => response.data.data.limits),
        // 남은 회차를 모두 예약한 PT 는 목록에 이용권이 없어도 휴회할 수 있어 회원만 있으면 묻는다
        enabled: isOpen && centerUser !== null,
        // 앞 회원 값을 붙이지 않는다
        placeholderData: undefined,
    });
    const limits = limitsQuery.data ?? [];

    // 상세의 만료일과 상태는 열 때 받은 행이라, 등록하면 닫고 새로 받은 목록을 보여 준다
    const finishPause = () => {
        queryClient.invalidateQueries({queryKey: ['owner', 'membership-pauses']});
        queryClient.invalidateQueries({queryKey: ['owner', 'notifications']});
        invalidateOwnerCenterUsers(queryClient);
        onClose();
        showAlert({title: '휴회를 등록했어요'});
    };

    return (
        <>
        <SidePanel isOpen={isOpen} onClose={onClose} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={detailPanelClassName} resetScrollOnOpen>
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="회원 상세" onBack={onClose}/>

                {centerUser !== null && (
                    <>
                        <section className={`${cardClassName} !mt-[24px]`}>
                            <div className="flex items-start justify-between gap-[12px]">
                                <div className="min-w-0">
                                    <p className={`truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{centerUser.name}</p>
                                    {center?.name && <p className={`mt-[2px] truncate ${captionClassName} ${secondaryTextClassName}`}>{center.name}</p>}
                                </div>
                                <span className={badgeClassName}>{FormatUserStatus[centerUser.status]?.replace('이용중', '이용 중')}</span>
                            </div>
                            <dl className={`${rowsClassName} border-t pt-[14px] ${borderColorClassName}`}>
                                <Row label="담당 트레이너" value={ptTicket === null ? EMPTY_CELL_LABEL : ptTicket.trainer.name}/>
                                <Row label="가입일" value={toDate(centerUser.joined_on)}/>
                                <Row label="연락처" value={maskContact(centerUser.contact)}/>
                            </dl>
                        </section>

                        <section className={cardClassName}>
                            <h3 className={cardTitleClassName}>보유 이용권</h3>
                            <dl className={rowsClassName}>
                                {membership === null && ptTicket === null && <Row label="이용 중인 이용권" value="없음"/>}
                                {membership !== null && (
                                    <Row label={membership.bundle_id ? `${membership.name} (두 지점 통합)` : membership.name} value={membership.remaining_days < 0 ? '만료' : `${toDate(membership.ended_on)} 만료`}/>
                                )}
                                {ptTicket !== null && <Row label={ptTicket.name} value={`${ptTicket.remaining_count}회 남음`}/>}
                                {limits.length === 0 && <Row label="휴회 가능 한도" value={EMPTY_CELL_LABEL}/>}
                                {limits.map(limit => (
                                    <Row key={`${limit.kind}-${limit.id}`} label={limits.length === 1 ? '휴회 가능 한도' : `휴회 가능 한도 (${limit.name})`} value={limit.is_allowed === 1 ? `${countLabel(limit)} / ${limit.remaining_days === null && limit.max_days !== null ? `1회 최대 ${limit.max_days}일` : daysLabel(limit.remaining_days)}` : '휴회 불가'}/>
                                ))}
                            </dl>
                            <button type="button" aria-haspopup="dialog" onClick={() => setIsPauseOpen(true)} className={secondaryButtonClassName}>휴회 직접 등록</button>
                        </section>

                        <OwnerContractList key={centerUser.id} centerUserId={centerUser.id} cardClassName={cardClassName} titleClassName={cardTitleClassName}/>

                        <section className={cardClassName}>
                            <h3 className={cardTitleClassName}>최근 출석</h3>
                            <dl className={rowsClassName}>
                                <Row label="마지막 방문" value={centerUser.last_checked_in_at === null ? EMPTY_CELL_LABEL : formatLastVisit(centerUser.last_checked_in_at)}/>
                            </dl>
                            <Link href={`/owner/pauses?center_user_id=${centerUser.id}`} className={secondaryButtonClassName}>출석 및 휴회 이력</Link>
                        </section>

                        {/* 시안에 없는 값. 원래 있던 정보라 아래에 둔다 (예비 시안) */}
                        <section className={cardClassName}>
                            <h3 className={cardTitleClassName}>추가 정보</h3>
                            <dl className={rowsClassName}>
                                <Row label="이메일" value={centerUser.email ?? EMPTY_CELL_LABEL} isWrapped/>
                                <Row label="앱 연동" value={centerUser.user?.deleted_at ? '앱 탈퇴' : centerUser.user_id === null ? '연동필요' : '연동됨'}/>
                                <Row label="방문 수" value={`${centerUser.check_in_count}회`}/>
                                {membership !== null && <Row label="회원권 시작일" value={toDate(membership.started_on)}/>}
                                {ptTicket !== null && <Row label="PT 진행" value={`${ptTicket.used_count}/${ptTicket.lesson_count}회`}/>}
                                {ptTicket !== null && <Row label="PT 만료일" value={hasNoEnd(ptTicket.expired_on) ? '기간 없음' : toDate(ptTicket.expired_on)}/>}
                            </dl>
                        </section>

                        <button type="button" aria-haspopup="dialog" onClick={() => setIsJournalOpen(true)} disabled={ptTicket === null} className={`mt-[16px] flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[var(--prot-color-brand-primary)] font-bold disabled:cursor-default disabled:opacity-40 ${bodySmallClassName} text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`}>수업 일지와 코칭 메모 보기</button>
                    </>
                )}
            </div>
        </SidePanel>
        {isPauseOpen && centerUser !== null && <RegisterModal centerUserId={centerUser.id} memberName={centerUser.name} onClose={() => setIsPauseOpen(false)} onDone={finishPause}/>}
        {centerUser !== null && <UserJournalPanels isOpen={isOpen && isJournalOpen} onClose={() => setIsJournalOpen(false)} centerUser={centerUser} onOpenMessage={onOpenMessage}/>}
        </>
    );
}
