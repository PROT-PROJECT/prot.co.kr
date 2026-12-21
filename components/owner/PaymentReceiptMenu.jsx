'use client';

import OwnerRowMenu, {rowMenuDividerClassName, rowMenuItemClassName} from "@/components/owner/OwnerRowMenu";

const itemClassName = `block w-[92px] text-center ${rowMenuItemClassName}`;

const dividedItemClassName = `h-[24px] pt-[1.5px] pb-[2px] ${rowMenuDividerClassName} ${itemClassName}`;

export default function PaymentReceiptMenu({label, isOpen, onOpen, onClose, onPrintReceipt, onPrintStatement, onRefund, buttonClassName}) {
    return (
        <OwnerRowMenu
            buttonLabel={`${label} 더보기`}
            menuLabel={`${label} 메뉴`}
            isOpen={isOpen}
            onOpen={onOpen}
            onClose={onClose}
            buttonClassName={buttonClassName}
            menuClassName="items-center"
        >
            {runAndClose => (
                <>
                    {onPrintReceipt !== null && (
                        <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onPrintReceipt)} className={itemClassName}>
                            영수증 출력
                        </button>
                    )}
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onPrintStatement)} className={onPrintReceipt === null ? itemClassName : dividedItemClassName}>
                        거래명세서 출력
                    </button>
                    {onRefund !== null && (
                        <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onRefund)} className={dividedItemClassName}>
                            환불하기
                        </button>
                    )}
                </>
            )}
        </OwnerRowMenu>
    );
}
