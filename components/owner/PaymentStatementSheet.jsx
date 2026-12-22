import {PaymentStatus} from "@/enums/statuses";
import {addHyphen, formatDate, formatDateTime, formatNumber, formatPaymentMethod, formatWon} from "@/lib/util/utils";

// 거래명세서 한 장 (A4 세로). 거래명세서 모달(PaymentStatementModal)의 미리보기와 인쇄용 사본이 같이 쓴다
// 인쇄 양식 시안을 받지 못해 일반적인 거래명세서 짜임(공급자, 공급받는 자, 품목별 공급가액과 세액, 합계)으로 정했다 (사용자 결정 12-14, 정해야할것 10-B6)
//   공급자는 결제를 받은 센터, 공급받는 자는 회원이다. 센터의 업태, 종목은 받지 않아 칸을 두지 않는다
//   공급가액과 세액은 서버가 일반과세자 기준(부가세 10%)으로 계산해 내려준다
//   환불한 결제는 환불 금액을 빼는 줄을 더해서 합계가 실제로 받은 금액이 된다
// 종이에 찍는 화면이라 화면 모드와 상관없이 흰 바탕에 검은 글자다. body 에 그리는 인쇄용 사본도 같은 모양이 되게 글꼴과 줄바꿈 규칙을 여기서 정한다
// 상호, 주소, 상품 이름이 길면 칸 안에서 줄을 바꾼다

const cellClassName = 'border border-[#8a8a8a] px-[8px] py-[7px] align-middle';

const headerCellClassName = `${cellClassName} bg-[#f3f3f3] text-center font-semibold`;

const amountCellClassName = `${cellClassName} text-right whitespace-nowrap tabular-nums`;

// 공급자, 공급받는 자 칸. rows: [{label, value}]
function PartyTable({title, rows}) {
    return (
        <table className="h-full w-full table-fixed border-collapse">
            <colgroup>
                <col className="w-[32px]"/>
                <col className="w-[76px]"/>
                <col/>
            </colgroup>
            <tbody>
                {rows.map((row, index) => (
                    <tr key={row.label}>
                        {index === 0 && <th scope="rowgroup" rowSpan={rows.length} className={`${headerCellClassName} break-all`}>{title}</th>}
                        <th scope="row" className={headerCellClassName}>{row.label}</th>
                        <td className={cellClassName}>{row.value}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

// payment: 결제 상세 (GET /api/owner/payments/{payment}. 센터와 대표, 회원을 같이 받는다)
export default function PaymentStatementSheet({payment}) {
    const {center, center_user: centerUser} = payment;
    const isRefunded = payment.status === PaymentStatus.REFUNDED;

    const lines = [
        {key: 'payment', date: payment.paid_at, name: payment.product_name, supplyAmount: payment.supply_amount, taxAmount: payment.tax_amount, amount: payment.amount},
        ...(isRefunded ? [{key: 'refund', date: payment.refunded_at, name: `${payment.product_name} 환불`, supplyAmount: -payment.refund_supply_amount, taxAmount: -payment.refund_tax_amount, amount: -payment.refund_amount}] : []),
    ];
    const getLineTotal = key => lines.reduce((total, line) => total + line[key], 0);
    const totalAmount = getLineTotal('amount');

    const supplierRows = [
        {label: '등록번호', value: addHyphen(center.business_number, true)},
        {label: '상호', value: center.name},
        {label: '대표자', value: center.owner.name},
        {label: '주소', value: center.address},
        // 센터 전화번호는 없을 수 있다. 종이 양식처럼 빈칸으로 둔다
        {label: '전화번호', value: center.contact === null ? '' : addHyphen(center.contact)},
    ];
    const customerRows = [
        {label: '성명', value: `${centerUser.name} 귀하`},
        {label: '연락처', value: addHyphen(centerUser.contact)},
        {label: '결제 방식', value: formatPaymentMethod(payment)},
        {label: '결제 일시', value: formatDateTime(payment.paid_at, '.')},
    ];

    return (
        <div className="w-full bg-white px-[14mm] py-[16mm] font-['Pretendard',sans-serif] text-[13px] leading-[18px] break-keep wrap-anywhere text-[#131313] [print-color-adjust:exact]">
            <p className="text-center text-[26px] leading-[34px] font-bold tracking-[10px]">거래명세서</p>
            <p className="mt-[18px]">거래일자: {formatDate(payment.paid_at, '.')}</p>

            <div className="mt-[8px] grid grid-cols-2 gap-[12px]">
                <PartyTable title="공급받는자" rows={customerRows}/>
                <PartyTable title="공급자" rows={supplierRows}/>
            </div>

            <div className="mt-[12px] flex items-center justify-between gap-[12px] border border-[#8a8a8a] bg-[#f3f3f3] px-[12px] py-[10px] font-bold">
                <span className="flex-none">합계금액 (공급가액 + 세액)</span>
                <span className="text-[18px] leading-[24px] tabular-nums">{formatWon(totalAmount)}</span>
            </div>

            <table className="mt-[12px] w-full table-fixed border-collapse">
                <colgroup>
                    <col className="w-[92px]"/>
                    <col/>
                    <col className="w-[48px]"/>
                    {/* 가장 큰 금액(10자리)의 환불 값 '-9,999,999,999' 이 한 줄에 들어가는 폭 */}
                    <col className="w-[120px]"/>
                    <col className="w-[104px]"/>
                    <col className="w-[120px]"/>
                </colgroup>
                <thead>
                    <tr>
                        {['일자', '품목', '수량', '공급가액', '세액', '금액'].map(label => (
                            <th key={label} scope="col" className={headerCellClassName}>{label}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {lines.map(line => (
                        <tr key={line.key}>
                            <td className={`${cellClassName} text-center tabular-nums`}>{formatDate(line.date, '.')}</td>
                            <td className={cellClassName}>{line.name}</td>
                            <td className={`${cellClassName} text-center`}>1</td>
                            <td className={amountCellClassName}>{formatNumber(line.supplyAmount)}</td>
                            <td className={amountCellClassName}>{formatNumber(line.taxAmount)}</td>
                            <td className={amountCellClassName}>{formatNumber(line.amount)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="font-bold">
                        <th scope="row" colSpan={3} className={`${cellClassName} bg-[#f3f3f3] text-center font-bold`}>합계</th>
                        <td className={amountCellClassName}>{formatNumber(getLineTotal('supplyAmount'))}</td>
                        <td className={amountCellClassName}>{formatNumber(getLineTotal('taxAmount'))}</td>
                        <td className={amountCellClassName}>{formatNumber(totalAmount)}</td>
                    </tr>
                </tfoot>
            </table>

            <p className="mt-[14px] text-[12px] leading-[18px] text-[#606060]">이 거래명세서는 세금계산서, 현금영수증, 카드 매출전표를 대신하지 않습니다.</p>
        </div>
    );
}
