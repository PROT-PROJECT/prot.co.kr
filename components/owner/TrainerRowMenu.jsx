'use client';

import OwnerRowMenu, {rowMenuDividerClassName, rowMenuSmallItemClassName} from "@/components/owner/OwnerRowMenu";

const itemClassName = `w-full text-left ${rowMenuSmallItemClassName}`;

export default function TrainerRowMenu({trainerName, isOpen, onOpen, onClose, onEdit, onDelete, isDeleting, onOpenJournal, buttonClassName}) {
    return (
        <OwnerRowMenu
            buttonLabel={`${trainerName} 더보기`}
            menuLabel={`${trainerName} 메뉴`}
            isOpen={isOpen}
            onOpen={onOpen}
            onClose={onClose}
            buttonClassName={buttonClassName}
            menuClassName="w-max"
        >
            {runAndClose => (
                <>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onEdit)} className={`block ${itemClassName}`}>수정하기</button>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onDelete)} disabled={isDeleting} className={`flex h-[22px] items-center disabled:cursor-default ${rowMenuDividerClassName} ${itemClassName}`}>
                        삭제하기
                    </button>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onOpenJournal)} className={`block pt-[5px] pb-[5.5px] ${rowMenuDividerClassName} ${itemClassName}`}>
                        수업일지 확인
                    </button>
                </>
            )}
        </OwnerRowMenu>
    );
}
