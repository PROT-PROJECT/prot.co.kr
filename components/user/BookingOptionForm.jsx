'use client';

import UserEmptyState from "@/components/user/UserEmptyState";
import SignFirstLink from "@/components/contract/SignFirstLink";
import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {showConfirm} from "@/lib/util/dialog";
import Skeleton from "@/components/app/Skeleton";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import useBookingOptionsQuery from "@/hooks/useBookingOptionsQuery";
import useOpenUserConversation from "@/hooks/useOpenUserConversation";
import useTrainerQuery from "@/hooks/useTrainerQuery";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import {formatDate, formatPtProductPrice} from "@/lib/util/utils";
import {formatPtPeriod, hasNoEnd, PT_ENTRY_NOTICE} from "@/lib/util/ptPeriod";

// 예약(옵션) 화면의 PT 상품 고르기와 화면 아래 다음으로 띠. Figma 예약(옵션)_회원(1:7841), 다크(31:25015) 기준
// 묶음은 예약 옵션 API 로 그린다: 체험 수업(trial_products), 1회 이용(1회 상품), PT 결제(다회 상품), 보유 이용권(pt_tickets). 빈 묶음은 그리지 않는다 (Figma 1:7841, 사용자 지시 12-23)
// 상품은 하나만 고르고, 처음에는 아무것도 고르지 않은 상태로 시작한다. Figma 에 PT 1회권이 골라져 있는 것은 입력 예시로 본다
// 다음으로는 상품을 고르면 Figma 연결대로 예약(일정)_회원(1:8162, /trainers/{id}/booking/schedule)으로 간다. 고른 상품은 주소의 pt_product_id 로 넘긴다
// 고르기 전에는 누를 수 없고, 모습은 같은 버튼 세트(PROT / Button)의 Disabled 변형을 따른다
// 서버가 막은 경우(403)는 문구를 알림으로 띄운다. 이 헬스장에서 예약할 수 없는 트레이너입니다는 axiosInstance 가 띄우고, 선택한 헬스장이 없습니다는 CenterGuard 가 내 정보를 다시 받은 뒤 띄운다 (헬스장 이용이 끝났으면 알림 없이 센터 선택으로 보낸다)

// 카드 모양은 Figma 고르지 않은 카드(PT 무료 체험) 값으로 통일한다
// Figma 골라진 카드(PT 1회권)는 높이 64px 에 라디오와 글자가 1 ~ 2px 다른 자리에 그려져있다
// 묶음 제목 위 간격은 첫 묶음이 13px, 그 뒤 묶음이 26px 이다. 목록 위 간격은 Figma 묶음마다 다르다
const groupLayouts = [
    {key: 'trial', title: '체험 수업', listClassName: 'mt-[5px] flex flex-col gap-[8px]'},
    {key: 'single', title: '1회 이용', listClassName: 'mt-[4px] flex flex-col gap-[8px]'},
    {key: 'product', title: 'PT 결제', listClassName: 'mt-[4px] flex flex-col gap-[8px]'},
    {key: 'ticket', title: '보유 이용권', listClassName: 'mt-[4px] flex flex-col gap-[8px]'},
];

const firstGroupTitleClassName = 'mt-[13px]';

const nextGroupTitleClassName = 'mt-[26px]';

const brandPriceClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

const freePriceClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const toProductOption = (product) => ({
    key: `product-${product.id}`,
    query: `pt_product_id=${product.id}`,
    name: product.name,
    description: [product.subtitle, `${product.lesson_minutes}분`, formatPtPeriod(product)].filter(Boolean).join(' · '),
    price: formatPtProductPrice(product.price),
    priceClassName: product.price === 0 ? freePriceClassName : brandPriceClassName,
});

const toTicketOption = (ptTicket) => ({
    key: `ticket-${ptTicket.id}`,
    query: `pt_ticket_id=${ptTicket.id}`,
    name: `기존 PT 잔여 ${ptTicket.remaining_count}회 사용`,
    description: hasNoEnd(ptTicket.expired_on) ? '기간 없음' : `${formatDate(ptTicket.expired_on).replaceAll('-', '.')} 만료`,
    price: '잔여',
    priceClassName: brandPriceClassName,
});

const getGroupOptions = (bookingOptions, groupKey) => {
    if (groupKey === 'ticket') return bookingOptions.pt_tickets.map(toTicketOption);
    if (groupKey === 'trial') return bookingOptions.trial_products.map(toProductOption);

    return bookingOptions.products.filter(product => (product.lesson_count === 1) === (groupKey === 'single')).map(toProductOption);
};

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const groupTitleClassName = `pl-[4px] font-bold whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)] ${bodySmallClassName}`;

// 상품 이름, 설명은 API 값이라 길면 줄바꿈되고 카드가 아래로 늘어난다. 라디오와 가격은 위쪽 자리에 남는다
const cardClassName = 'flex min-h-[63px] w-full cursor-pointer items-start gap-[var(--prot-shared-itemspacing-12,12px)] rounded-[var(--prot-shared-cornerradius-16,16px)] border pr-[14.29px] pb-[11px] pl-[13.66px] text-left drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:drop-shadow-none';

const selectedCardClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-canvas)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)]';

const otherCardClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 라디오. 고른 것은 붉은 원 안에 흰 점, 고르지 않은 것은 테두리 원이다. 고를 때 크기가 바뀌지 않게 고른 원에도 투명 테두리를 둔다
const radioClassName = 'mt-[19.5px] flex size-[22px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-22,22px)] border';

const selectedRadioClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const otherRadioClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-text-secondary)]';

// 이름, 설명 글자 칸. Figma 이름과 설명 글자는 2px 겹쳐 있다 (위 끝 사이 18.34px)
const textColumnClassName = `flex min-w-0 flex-1 flex-col pt-[11.66px] ${bodySmallClassName}`;

const descriptionClassName = '-mt-[1.66px]';

const priceClassName = `mt-[19.83px] flex-none font-extrabold whitespace-nowrap ${bodySmallClassName}`;

// Figma Button (Kind=Primary, Size=Medium). 높이 48px, 글자는 수정본 원본대로 Label(14px)이다
const nextButtonClassName = `h-[48px] w-full ${labelClassName}`;

// trainerId: 예약할 트레이너 id (옵션 API 와 다음 화면 주소에 쓴다)
export default function BookingOptionForm({trainerId}) {
    const [selectedOptionKey, setSelectedOptionKey] = useState('');
    const {data: bookingOptions, isLoading, isError} = useBookingOptionsQuery(trainerId);
    const openConversation = useOpenUserConversation();
    const {data: trainer} = useTrainerQuery(trainerId, BACKGROUND_REQUEST_CONFIG);
    const isMessageBlocked = trainer?.can_message === 0;
    const router = useRouter();

    if (isError) return null;

    // 서명 전인 이용권이 있으면 서명을 안내하고, 같은 PT 를 다시 사지 않게 결제 묶음은 그리지 않는다
    const unsignedTickets = bookingOptions?.unsigned_tickets ?? [];
    const groups = isLoading ? [] : groupLayouts
        .filter(layout => unsignedTickets.length === 0 || layout.key === 'ticket' || layout.key === 'trial')
        .map(layout => ({...layout, options: getGroupOptions(bookingOptions, layout.key)}))
        .filter(group => group.options.length > 0);
    // 다시 받은 옵션에 고른 상품이 없으면(그 사이 무료 체험을 신청한 경우) 고르지 않은 것으로 본다
    const selectedOption = groups.flatMap(group => group.options).find(option => option.key === selectedOptionKey);

    // Figma '예약 / 수업 선택 안내'(1879:32067). 보유 이용권을 고르면 차감을 알리고 일정 화면으로 간다
    const confirmTicket = async () => {
        const isConfirmed = await showConfirm({title: '이용권으로 예약할까요?', description: '보유한 이용권을 사용하면 수업을 확인한 뒤\nPT 잔여 횟수에서 1회가 차감돼요.', confirmLabel: '일정 선택', cancelLabel: '취소'});
        if (isConfirmed) router.push(`/trainers/${trainerId}/booking/schedule?${selectedOption.query}`);
    };

    return (
        <>
            <p className={`mt-[10px] pl-[4px] break-keep font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{PT_ENTRY_NOTICE}</p>
            {isLoading ? (
                <BookingOptionGroupsSkeleton/>
            ) : groups.length === 0 && unsignedTickets.length === 0 && isMessageBlocked ? (
                <UserEmptyState className="mt-[120px]" title="지금은 예약할 수업이 없어요" description="다른 선생님의 수업을 살펴보세요." actionLabel="다른 트레이너" href="/trainers"/>
            ) : groups.length === 0 && unsignedTickets.length === 0 ? (
                <UserEmptyState className="mt-[120px]" title="지금은 예약할 수업이 없어요" description={'다른 선생님의 수업을 살펴보거나\n트레이너에게 가능한 시간을 물어보세요.'} secondaryLabel="다른 트레이너" secondaryHref="/trainers" actionLabel="메시지 보내기" onAction={() => openConversation.mutate(trainerId)} actionDisabled={openConversation.isPending || openConversation.isSuccess}/>
            ) : (
                <div role="radiogroup" aria-label="수업">
                    {unsignedTickets.length > 0 && (
                        <section>
                            <h3 className={`${groupTitleClassName} ${firstGroupTitleClassName}`}>서명 필요</h3>
                            {unsignedTickets.map(ticket => (
                                <div key={ticket.id} className="mt-[4px]">
                                    <p className={`pl-[4px] font-bold wrap-anywhere text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${bodySmallClassName}`}>{`${ticket.name} · 잔여 ${ticket.remaining_count}회`}</p>
                                    <SignFirstLink contractId={ticket.contract_id} className="mt-[4px]"/>
                                </div>
                            ))}
                        </section>
                    )}
                    {groups.map((group, index) => (
                        <section key={group.key}>
                            <h3 className={`${groupTitleClassName} ${index === 0 && unsignedTickets.length === 0 ? firstGroupTitleClassName : nextGroupTitleClassName}`}>{group.title}</h3>
                            <div className={group.listClassName}>
                                {group.options.map(option => {
                                    const isSelected = option.key === selectedOptionKey;
                                    return (
                                        <button key={option.key} type="button" role="radio" aria-checked={isSelected} onClick={() => setSelectedOptionKey(option.key)} className={`${cardClassName} ${isSelected ? selectedCardClassName : otherCardClassName}`}>
                                            <span className={`${radioClassName} ${isSelected ? selectedRadioClassName : otherRadioClassName}`}>
                                                {isSelected && <span className="size-[8px] rounded-[var(--prot-shared-cornerradius-8,8px)] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-text-secondary)]"/>}
                                            </span>
                                            <span className={textColumnClassName}>
                                                <span className="font-bold wrap-anywhere text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{option.name}</span>
                                                <span className={`${descriptionClassName} font-normal wrap-anywhere text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{option.description}</span>
                                            </span>
                                            <span className={`${priceClassName} ${option.priceClassName}`}>{option.price}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            )}

            {/* 하단 버튼 띠. 밝은 시안은 아래에서 위로 흐려지는 띠, 다크 시안은 단색 띠다. Figma 띠는 본문과 같이 스크롤되게 놓여 있지만 버튼 뒤 바탕이라 버튼과 같이 고정한다 */}
            <div className={`${fixedBottomClassName} ${bottomFadeClassName} pt-[44.67px] pr-[19.81px] pb-[calc(22px+env(safe-area-inset-bottom))] pl-[20.19px]`}>
                {selectedOption?.key.startsWith('ticket-') ? (
                    <button type="button" onClick={confirmTicket} className={`${nextButtonClassName} ${primaryButtonClassName}`}>다음으로</button>
                ) : selectedOption ? (
                    <Link href={`/trainers/${trainerId}/booking/schedule?${selectedOption.query}`} className={`${nextButtonClassName} ${primaryButtonClassName}`}>다음으로</Link>
                ) : (
                    <button type="button" disabled className={`${nextButtonClassName} ${disabledPrimaryButtonClassName}`}>다음으로</button>
                )}
            </div>
        </>
    );
}

// 옵션을 받기 전 자리. 묶음 수와 카드 수는 데이터마다 달라서 두 묶음(트레이너 등록 상품, PT 결제)에 카드 하나씩 그린다
// 묶음 제목과 라디오는 고정 모습이라 그대로 두고, 이름, 설명, 가격 글자를 같은 줄 높이의 상자로 그린다
function BookingOptionGroupsSkeleton() {
    return (
        <div aria-busy="true">
            {groupLayouts.slice(0, 2).map((layout, index) => (
                <section key={layout.key}>
                    <h3 className={`${groupTitleClassName} ${index === 0 ? firstGroupTitleClassName : nextGroupTitleClassName}`}>{layout.title}</h3>
                    <div className={layout.listClassName}>
                        <div className={`${cardClassName} ${otherCardClassName} cursor-default`}>
                            <div className={`${radioClassName} ${otherRadioClassName}`}/>
                            <div className={textColumnClassName}>
                                <div className="py-[3px]">
                                    <Skeleton className="h-[14px] w-[100px] rounded-[4px]"/>
                                </div>
                                <div className={`${descriptionClassName} py-[3px]`}>
                                    <Skeleton className="h-[14px] w-[150px] max-w-full rounded-[4px]"/>
                                </div>
                            </div>
                            <div className={`${priceClassName} py-[3px]`}>
                                <Skeleton className="h-[14px] w-[56px] rounded-[4px]"/>
                            </div>
                        </div>
                    </div>
                </section>
            ))}
        </div>
    );
}
