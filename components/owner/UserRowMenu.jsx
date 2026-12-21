'use client';

import OwnerRowMenu, {rowMenuDividerClassName, rowMenuSmallItemClassName} from "@/components/owner/OwnerRowMenu";

const itemClassName = `w-full text-left ${rowMenuSmallItemClassName}`;

export default function UserRowMenu({userName, isOpen, onOpen, onClose, onEdit, onDelete, isDeleting, buttonClassName}) {
    return (
        <OwnerRowMenu
            buttonLabel={`${userName} 더보기`}
            menuLabel={`${userName} 메뉴`}
            isOpen={isOpen}
            onOpen={onOpen}
            onClose={onClose}
            buttonClassName={buttonClassName}
        >
            {runAndClose => (
                <>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onEdit)} className={`block ${itemClassName}`}>수정하기</button>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onDelete)} disabled={isDeleting} className={`flex h-[22px] items-center disabled:cursor-default ${rowMenuDividerClassName} ${itemClassName}`}>
                        삭제하기
                    </button>
                </>
            )}
        </OwnerRowMenu>
    );
}
