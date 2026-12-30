'use client';

import OwnerRowMenu, {rowMenuDividerClassName, rowMenuItemBaseClassName, rowMenuItemClassName} from "@/components/owner/OwnerRowMenu";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";

// 트레이너 행 오른쪽 더보기(⋯) 버튼과 메뉴. Figma 트레이너_ 더보기 시(1:3417, 다크 31:36287, PROT / Menu Kind=Menu 2) 144x124
// 같은 페이지 05 섹션의 트레이너 수정, 삭제 메뉴(1:3413, Menu 1) 는 회원 관리 섹션에 있어 회원 행 메뉴(UserRowMenu)가 쓰고,
// 트레이너 관리 섹션(06)에 있는 이 메뉴를 트레이너 행 메뉴로 쓴다. 섹션 설명(트레이너 관리 → 더보기 → 정보 수정)과 맞는다
// 버튼, 메뉴 자리, 닫는 방법은 대표 웹 행 메뉴 틀(OwnerRowMenu)이 맡는다
// 순서는 수업일지 확인, 수정하기, 구분선, 삭제하기(빨강)

const itemClassName = `w-full text-left py-[8px] ${rowMenuItemClassName}`;
const deleteClassName = `w-full text-left pt-[12px] pb-[8px] ${rowMenuItemBaseClassName} ${bodySmallClassName} text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]`;

// 삭제하기는 메뉴를 닫고 onDelete 를 부른다. 트레이너 표(TrainerBoard)가 공용 확인 모달로 한 번 묻고 센터에서 지운다 (DELETE /api/owner/center-trainers/{id}, 11)
//   담당 회원의 PT 나 대기 중인 예약 신청이 남아 있으면 서버 문구가 알림으로 뜨고 지우지 않는다
// trainerName: 버튼 이름에 쓰는 트레이너 이름, isOpen: 메뉴 열림, onOpen, onClose: 메뉴 열고 닫기
// onEdit: 수정하기를 누를 때, onDelete: 삭제하기를 누를 때, isDeleting: 지우는 중 (삭제하기를 막는다)
// onOpenJournal: 수업일지 확인을 누를 때
export default function TrainerRowMenu({trainerName, isOpen, onOpen, onClose, onEdit, onDelete, isDeleting, onOpenJournal, buttonClassName}) {
    return (
        <OwnerRowMenu
            buttonLabel={`${trainerName} 더보기`}
            menuLabel={`${trainerName} 메뉴`}
            isOpen={isOpen}
            onOpen={onOpen}
            onClose={onClose}
            buttonClassName={buttonClassName}
            menuClassName="w-[144px] gap-0!"
        >
            {runAndClose => (
                <>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onOpenJournal)} className={`block ${itemClassName}`}>수업일지 확인</button>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onEdit)} className={`block ${itemClassName}`}>수정하기</button>
                    <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => runAndClose(onDelete)} disabled={isDeleting} className={`block disabled:cursor-default disabled:opacity-40 ${rowMenuDividerClassName} ${deleteClassName}`}>
                        삭제하기
                    </button>
                </>
            )}
        </OwnerRowMenu>
    );
}
