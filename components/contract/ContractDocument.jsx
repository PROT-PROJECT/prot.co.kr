'use client';

import {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import ContractBody from "@/components/contract/ContractBody";
import SignaturePad from "@/components/contract/SignaturePad";
import useLeaveConfirm from "@/hooks/useLeaveConfirm";
import {formatWon} from "@/lib/util/utils";

// 계약서 한 건: 판매자와 중개자, 상품, 본문, 서명. 회원앱과 대표 웹이 같이 쓴다
// onSign({document_hash, signature, is_adult, identity_checked}) 이 없으면 보기만 한다. atCenter 는 센터 화면에서 대표가 회원의 서명을 받는 때다
export default function ContractDocument({contract, onSign, onSigned, atCenter = false}) {
    const [signature, setSignature] = useState(null);
    const [checks, setChecks] = useState({read: false, adult: false, identity: false});
    const {seller, member, product, number} = contract.summary;

    const signMutation = useMutation({
        mutationFn: () => onSign({document_hash: contract.document_hash, signature, is_adult: checks.adult, ...(atCenter && {identity_checked: checks.identity})}),
        onSuccess: () => onSigned?.(),
    });
    // 회원 앱에서 서명을 그려 둔 채 뒤로 가면 먼저 묻는다
    useLeaveConfirm(!atCenter && Boolean(onSign) && contract.signed_at === null && signature !== null && !signMutation.isPending && !signMutation.isSuccess);
    const canSign = signature !== null && checks.read && checks.adult && (!atCenter || checks.identity) && !signMutation.isPending;

    const check = (key, label) => (
        <label className="flex cursor-pointer items-start gap-[8px] py-[3px]">
            <input type="checkbox" checked={checks[key]} onChange={event => setChecks(value => ({...value, [key]: event.target.checked}))} className="mt-[3px]"/>
            <span>{label}</span>
        </label>
    );
    const rows = [
        ['상품', product.name],
        ...(product.shared_center ? [['함께 이용하는 지점', product.shared_center]] : []),
        ['금액', formatWon(product.price)],
        ['이용 기간', `${product.started_on} ~ ${product.ended_on ?? '기간 없음'}`],
        ...(product.lesson_count ? [['수업', `${product.lesson_count}회 × ${product.lesson_minutes}분`], ['담당 트레이너', product.trainer_name]] : []),
        ['결제', `${product.payment_method} ${formatWon(product.paid_amount)}`],
        ['회원', `${member.name} · ${member.contact}`],
        ['계약번호', number],
    ];

    return (
        <div className="text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">
            <p className="font-bold">{contract.title}</p>
            <section aria-label="판매자" className="mt-[8px] rounded-[12px] border border-current/15 p-[12px]">
                <p><strong>판매자 {seller.name}</strong> · 대표 {seller.representative} · 사업자등록번호 {seller.business_number}</p>
                <p>{seller.center_name} · {seller.address} · {seller.contact || '-'}</p>
                <p className="mt-[6px]">헬스장이 시설과 수업을 제공하고 이용권 해지와 환불을 처리합니다. 프로티는 통신판매중개자로서 이 상품의 판매계약 당사자가 아닙니다.</p>
            </section>
            <dl className="mt-[8px]">
                {rows.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-[12px] py-[2px]">
                        <dt className="flex-none opacity-60">{label}</dt>
                        <dd className="min-w-0 text-right break-words">{value}</dd>
                    </div>
                ))}
            </dl>
            <div className="mt-[12px] border-t border-current/15 pt-[4px]">
                <ContractBody body={contract.body}/>
                {/* 자체 양식의 쪽 그림. 서버가 PNG, JPEG data URL 만 받는다 */}
                {contract.pages.map((page, index) => <img key={index} src={page} alt={`계약서 ${index + 1}쪽`} className="mt-[8px] w-full border border-current/15 bg-white"/>)}
            </div>

            {contract.signed_at !== null ? (
                <section aria-label="서명" className="mt-[16px] border-t border-current/15 pt-[10px]">
                    <p>판매자 {seller.name} 대표 {seller.representative} · 서명 요청 {seller.requested_at}</p>
                    <p>회원 {contract.signer_name} · {contract.signed_at} · {contract.sign_method === 'CENTER' ? '센터 화면에서 서명' : '회원 앱에서 서명'}</p>
                    <img src={contract.signature} alt={`${contract.signer_name} 서명`} className="mt-[6px] w-[240px] max-w-full rounded-[8px] bg-white"/>
                </section>
            ) : onSign && (
                <section aria-label="서명하기" className="mt-[16px] border-t border-current/15 pt-[10px]">
                    {contract.is_required && <p className="mb-[6px] font-bold">서명을 마치면 이용할 수 있어요.</p>}
                    {check('read', '판매자와 상품, 결제금액, 이용 조건 및 해지·환불 기준을 확인하고 서명합니다.')}
                    {check('adult', '회원은 만 19세 이상입니다.')}
                    {atCenter && check('identity', '서명하는 사람이 회원 본인인지 확인했습니다.')}
                    <div className="mt-[8px]"><SignaturePad onChange={setSignature}/></div>
                    <button type="button" onClick={() => signMutation.mutate()} disabled={!canSign} className="mt-[10px] h-[48px] w-full cursor-pointer rounded-[14px] bg-[var(--prot-color-brand-primary)] font-bold text-white disabled:cursor-default disabled:opacity-40">서명하기</button>
                </section>
            )}
        </div>
    );
}
