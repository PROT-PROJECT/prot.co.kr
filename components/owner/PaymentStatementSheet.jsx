import {PaymentStatus} from "@/enums/statuses";
import {addHyphen, formatDate, formatDateTime, formatNumber, formatPaymentMethod, formatWon} from "@/lib/util/utils";

const cellClassName = 'border border-[#8a8a8a] px-[8px] py-[7px] align-middle';

const headerCellClassName = `${cellClassName} bg-[#f3f3f3] text-center font-semibold`;

const amountCellClassName = `${cellClassName} text-right whitespace-nowrap tabular-nums`;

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
