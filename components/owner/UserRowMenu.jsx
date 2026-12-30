'use client';

import Link from "next/link";
import OwnerRowMenu, {rowMenuDividerClassName, rowMenuSmallItemClassName} from "@/components/owner/OwnerRowMenu";

// 회원 행 오른쪽 더보기(⋯) 버튼과 수정, 삭제 메뉴. Figma 트레이너 · 수정·삭제 메뉴(1:3413, 다크 31:35836, PROT / Menu Kind=Menu 1)
// 메뉴 프레임 이름은 트레이너지만 회원 관리 섹션(05)에 있고, 트레이너 관리 더보기에는 따로 더보기 메뉴(1:3417, 수정하기, 삭제하기, 수업일지 확인)가 있어서
// 회원 행 더보기 메뉴로 쓴다. 섹션 설명(회원 관리 → 회원 추가 / 수정 / 메시지)의 수정이 이 메뉴의 수정하기로 이어진다
// 버튼, 메뉴 자리, 닫는 방법은 대표 웹 행 메뉴 틀(OwnerRowMenu)이 맡는다
// Figma 는 삭제하기 칸을 44px 고정 폭으로 그려 구분선이 수정하기 글자보다 짧다. 두 항목을 같은 폭(메뉴 안쪽 폭)으로 맞추고 글자를 왼쪽에 둔다

const itemClassName = `w-full text-left ${rowMenuSmallItemClassName}`;

// 삭제하기는 메뉴를 닫고 onDelete 를 부른다. 회원 표(UserBoard)가 공용 확인 모달로 한 번 묻고 지운다 (DELETE /api/owner/center-users/{id}, 11)
// userName: 버튼 이름에 쓰는 회원 이름, isOpen: 메뉴 열림, onOpen, onClose: 메뉴 열고 닫기, onEdit: 수정하기를 누를 때
// onDelete: 삭제하기를 누를 때, isDeleting: 지우는 중 (삭제하기를 막는다)
export default function UserRowMenu({pauseHref, userName, isOpen, onOpen, onClose, onEdit, onDelete, onMessage, isDeleting, buttonClassName}) {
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
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onEdit)} className={`block ${itemClassName}`}>회원 정보 수정</button>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onMessage)} className={`block ${itemClassName}`}>메시지 보내기</button>
                    <Link role="menuitem" href={pauseHref} className={`block ${itemClassName}`}>휴회 관리</Link>
                    {/* 구분선이 있는 칸은 Figma 대로 높이 22px 이고 글자를 가운데에 둔다 */}
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onDelete)} disabled={isDeleting} className={`flex h-[22px] items-center disabled:cursor-default ${rowMenuDividerClassName} ${itemClassName}`}>
                        회원 삭제
                    </button>
                </>
            )}
        </OwnerRowMenu>
    );
}
