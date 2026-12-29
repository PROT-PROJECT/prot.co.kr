'use client';

import OwnerRowMenu, {rowMenuDividerClassName, rowMenuItemClassName} from "@/components/owner/OwnerRowMenu";

// 결제 행 비고 칸의 더보기(⋯) 버튼과 증빙 출력 메뉴. Figma 결제 · 증빙 출력 메뉴(1:3423, 다크 31:35840) 116x64
// 메뉴 프레임은 회원 관리 섹션(05)에 있지만 영수증, 거래명세서 출력은 결제 건에 쓰는 메뉴이고, 결제내역01(1:3427) 비고 칸에 이 메뉴를 열 더보기 버튼이 있어서 그 버튼으로 연다
// 버튼, 메뉴 자리, 닫는 방법은 회원 관리 수정·삭제 메뉴와 같은 대표 웹 행 메뉴 틀(OwnerRowMenu)이 맡는다
// 영수증 출력은 영수증 모달(PaymentReceiptModal)을 띄우고, 거기서 토스페이먼츠가 발급한 영수증(카드 매출전표, 계좌이체 현금영수증이나 결제내역 확인서)을 새 탭으로 연다
//   회원앱에서 토스로 받은 결제(is_toss_payment 1)에만 있다. 대표가 기록한 현장 결제는 토스 영수증이 없고, 직접 만들어 인쇄하면 매출전표나 현금영수증으로 오해할 수 있어 항목을 그리지 않는다 (사용자 결정 12-14, 정해야할것 10-B6)
// 거래명세서 출력은 모든 결제에 있고 누르면 거래명세서 모달(PaymentStatementModal)을 띄운다
// 환불하기는 설계대로 메뉴에 더한 항목이다 (설계 10 화면별 API 121). 지금 환불할 수 있는 결제(서버 is_refundable)에만 있고 누르면 환불 모달(PaymentRefundModal)을 띄운다

const itemClassName = `block w-[92px] text-center ${rowMenuItemClassName}`;

// 구분선이 있는 칸은 Figma 대로 높이 24px 이다
const dividedItemClassName = `h-[24px] pt-[1.5px] pb-[2px] ${rowMenuDividerClassName} ${itemClassName}`;

// label: 버튼 이름에 쓰는 결제 건 이름, isOpen: 메뉴 열림, onOpen, onClose: 메뉴 열고 닫기
// onPrintReceipt: 영수증 출력을 누를 때 (토스 결제가 아니면 null 이고 항목을 그리지 않는다), onPrintStatement: 거래명세서 출력을 누를 때
// onRefund: 환불하기를 누를 때 (환불할 수 없는 결제면 null 이고 항목을 그리지 않는다)
export default function PaymentReceiptMenu({label, isOpen, onOpen, onClose, onPrintReceipt, onPrintStatement, onRefund, onRefundRecord = null, buttonClassName}) {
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
                    {onRefundRecord !== null && (
                        <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onRefundRecord)} className={dividedItemClassName}>
                            환불 기록
                        </button>
                    )}
                </>
            )}
        </OwnerRowMenu>
    );
}
