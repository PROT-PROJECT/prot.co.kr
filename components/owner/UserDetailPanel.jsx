'use client';

import {useId} from "react";
import Link from "next/link";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import SidePanel from "@/components/owner/SidePanel";
import {detailPanelBodyClassName, detailPanelClassName, sectionTitleClassName} from "@/components/owner/TrainerUserDetailPanel";
import {panelCardClassName} from "@/components/owner/TrainerUserListPanel";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {FormatUserStatus} from "@/enums/statuses";
import {bodySmallClassName, borderColorClassName, brandTextClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {formatDate, formatLastVisit} from "@/lib/util/utils";

// 회원 관리의 회원 상세 패널 (수정 요청서 23: 이용권, 출석, 담당 강사). Figma 28 / 회원과 문의 관리의 회원 상세 / 이용권과 출석 (2186-59324) 틀이다
// 값은 회원 표 행(GET /api/owner/center-users)에 오는 것만 쓴다. 회원권과 PT 이용권은 지금 쓰는 것 하나씩이다
// 시안에 있어도 서버에 없거나 이어진 화면이 없는 것은 그리지 않았다: 휴회 가능 한도, 휴회 직접 등록, 출석 및 휴회 이력, 수업 일지와 코칭 메모 보기 버튼
// 시안에 없지만 표 행에 오는 이메일, 앱 연동, 방문 수는 그대로 두었다

const toDate = (date) => formatDate(date, '.');

const secondaryButtonClassName = `mt-[14px] flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[12px] border font-bold disabled:cursor-default disabled:opacity-40 ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`;

// 010-****-0931
const maskContact = contact => {
    const digits = String(contact ?? '').replace(/\D/g, '');
    return digits.length >= 10 ? `${digits.slice(0, 3)}-****-${digits.slice(-4)}` : EMPTY_CELL_LABEL;
};

const Row = ({label, value}) => (
    <div className="flex justify-between gap-[12px]">
        <dt className={`flex-none font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</dt>
        <dd className={`min-w-0 text-right font-semibold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{value}</dd>
    </div>
);

const Card = ({title = null, footer = null, children}) => (
    <section className="mt-[16px]">
        {title !== null && <h3 className={`pl-[11.374px] ${sectionTitleClassName}`}>{title}</h3>}
        <div className={`${title === null ? '' : 'mt-[9.535px]'} p-[15.545px] ${panelCardClassName}`}>
            <dl className="flex flex-col gap-[9px]">{children}</dl>
            {footer}
        </div>
    </section>
);

// 이용권 한 줄: 이름과 남은 것 (이름 아래 작은 글씨는 있을 때만)
const TicketRow = ({name, note = null, value}) => (
    <div className="flex items-start justify-between gap-[12px]">
        <div className="min-w-0">
            <dt className={`font-normal wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{name}</dt>
            {note !== null && <p className={`${captionClassName} ${secondaryTextClassName}`}>{note}</p>}
        </div>
        <dd className={`flex-none text-right font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{value}</dd>
    </div>
);

export default function UserDetailPanel({isOpen, onClose, centerUser}) {
    const titleId = useId();
    const {data: center} = useOwnerCenterQuery();
    const membership = centerUser?.membership ?? null;
    const ptTicket = centerUser?.pt_ticket ?? null;

    return (
        <SidePanel isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={detailPanelClassName} resetScrollOnOpen>
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="회원 상세" onBack={onClose}/>

                {centerUser !== null && (
                    <>
                        <div className="mt-[24px] flex items-start justify-between gap-[12px]">
                            <div className="min-w-0">
                                <p className={`truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{centerUser.name}</p>
                                {center?.name && <p className={`mt-[2px] truncate ${bodySmallClassName} ${secondaryTextClassName}`}>{center.name}</p>}
                            </div>
                            <span className={`mt-[4px] flex-none rounded-full bg-[rgba(245,67,54,0.1)] px-[10px] py-[3px] font-bold ${captionClassName} ${brandTextClassName}`}>{FormatUserStatus[centerUser.status]}</span>
                        </div>

                        <Card>
                            <Row label="담당 트레이너" value={ptTicket === null ? EMPTY_CELL_LABEL : ptTicket.trainer.name}/>
                            <Row label="가입일" value={toDate(centerUser.joined_on)}/>
                            <Row label="연락처" value={maskContact(centerUser.contact)}/>
                        </Card>

                        <Card title="보유 이용권" footer={<Link href={`/owner/pauses?center_user_id=${centerUser.id}`} className={secondaryButtonClassName}>휴회 직접 등록</Link>}>
                            {membership === null && ptTicket === null && <Row label="이용 중인 이용권" value="없음"/>}
                            {membership !== null && (
                                <TicketRow name={membership.name} note={membership.bundle_id ? '두 지점 통합 회원권' : null} value={membership.remaining_days < 0 ? '만료' : `${toDate(membership.ended_on)} 만료`}/>
                            )}
                            {ptTicket !== null && <TicketRow name={ptTicket.name} value={`${ptTicket.remaining_count}회 남음`}/>}
                            {/* 한도는 휴회 기간을 정해야 서버가 알려 줘서(직접 등록 창) 여기서는 비운다 */}
                            <Row label="휴회 가능 한도" value={EMPTY_CELL_LABEL}/>
                        </Card>

                        {/* 출석 이력과 수업 일지 모아 보기는 서버에 없어 자리만 둔다 */}
                        <Card title="최근 출석" footer={<button type="button" disabled className={secondaryButtonClassName}>출석 및 휴회 이력</button>}>
                            <Row label="마지막 방문" value={centerUser.last_checked_in_at === null ? EMPTY_CELL_LABEL : formatLastVisit(centerUser.last_checked_in_at)}/>
                        </Card>

                        <button type="button" disabled className={secondaryButtonClassName}>수업 일지와 코칭 메모 보기</button>
                    </>
                )}
            </div>
        </SidePanel>
    );
}
