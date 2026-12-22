'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import {
    characterCountClassName,
    inputSheetCancelButtonClassName,
    inputSheetDescriptionClassName,
    inputSheetPanelClassName,
    inputSheetSubmitButtonClassName,
    inputSheetTitleClassName,
    textareaBorderClassName,
    textareaFieldClassName,
} from "@/components/trainer/trainerClassNames";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";
import {COACHING_MEMO_MAX_LENGTH} from "@/lib/util/constants";

/*
 * 트레이너앱 회원 상세의 코칭 메모 수정 바텀시트 (PATCH /api/trainer/users/{centerUser}/coaching-memo, 설계 11)
 * Figma 에 수정 화면이 없어(정해야할것 트레이너-6, 11-G) 수업일지 외부 링크 시트(JournalLinkSheet)와 같은 모양으로 만들었다 (사용자 지시 12-08, 고객 확인 전 기본안)
 *   제목과 안내, 글 입력칸(최대 1000자, 글자 수), [취소] [저장하기]. 입력칸은 글이 늘면 함께 늘다가 화면 높이의 40% 부터 칸 안에서 스크롤한다
 * 코칭 메모는 회원에게 보이지 않고, 대표 웹 트레이너 관리의 회원별 정보에서 대표가 본다 (11-G)
 * [저장하기]는 바꾼 내용이 있을 때만 누를 수 있고 저장하는 동안 막는다. 비우고 저장하면 메모를 지운다 (서버가 앞뒤 공백을 지우고 빈 값을 지움으로 받는다)
 *   저장하면 회원 상세와 담당 회원 목록(['trainer', 'users'])을 다시 받은 뒤 닫는다. 서버가 거절하면(담당 회원이 아님 등) 그 문구가 알림으로 뜨고 시트는 그대로 둔다
 *   줄바꿈은 브라우저가 CRLF 로 바꿔 보내지만 서버가 LF 로 되돌려 한 글자로 센다 (화면 글자 수와 같다, 백엔드 NormalizeLineEndings 미들웨어)
 * [취소], 손잡이, 딤, 끌어내리기는 바꾼 내용을 버리고 닫는다. 저장하는 동안은 닫지 않는다 (저장 뒤 닫기가 다시 연 시트를 닫거나, 실패했을 때 쓴 글이 사라지지 않게)
 * 열 때마다 지금 메모로 다시 채운다
 */

// isOpen, onClose: 열림과 닫기, centerUserId: 회원(CenterUser) id, memo: 지금 코칭 메모 (없으면 null)
export default function CoachingMemoSheet({isOpen, onClose, centerUserId, memo}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    // 예전에 CRLF 로 저장된 메모도 입력칸 값(LF)과 같게 비교하고 센다
    const savedMemo = (memo ?? '').replaceAll('\r\n', '\n');
    const [draft, setDraft] = useState(savedMemo);

    // 열 때 입력칸을 지금 메모로 다시 채운다. 연 동안 회원 상세를 다시 받아도 쓰던 글은 그대로 둔다
    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setDraft(savedMemo);
    }

    const saveMutation = useMutation({
        mutationFn: (coachingMemo) => trainerUsersApi.updateCoachingMemo(centerUserId, {coaching_memo: coachingMemo}),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['trainer', 'users']});
            onClose();
        },
    });

    // 서버가 앞뒤 공백을 지우고 저장해서 공백만 바꾼 것은 바꾼 내용으로 보지 않는다
    const isChanged = draft.trim() !== savedMemo;

    const closeSheet = () => {
        if (!saveMutation.isPending) onClose();
    };

    return (
        <BottomSheet isOpen={isOpen} onClose={closeSheet} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={inputSheetPanelClassName}>
            <SheetHandle onClose={closeSheet} className="top-[2px]"/>

            <div className="flex w-full flex-col gap-[6px] text-center">
                <h2 id={titleId} className={inputSheetTitleClassName}>코칭 메모</h2>
                <p className={inputSheetDescriptionClassName}>회원에게는 보이지 않고 센터 대표님만 볼 수 있어요.</p>
            </div>

            <div className="flex w-full flex-col gap-[6px]">
                {/* 메모는 여러 줄이라 줄바꿈을 그대로 저장한다. 길게 눌러 고칠 글자를 고를 수 있게 글자 선택을 연다 (AppFrame 은 글자 선택을 막는다) */}
                <textarea
                    aria-labelledby={titleId}
                    value={draft}
                    maxLength={COACHING_MEMO_MAX_LENGTH}
                    onChange={event => setDraft(event.target.value)}
                    placeholder="회원의 목표, 몸 상태, 수업 때 신경 쓸 점을 적어주세요."
                    className={`min-h-[160px] max-h-[40dvh] overflow-y-auto select-text ${textareaFieldClassName} ${textareaBorderClassName}`}
                />
                <p className={characterCountClassName}>{`${draft.length} / ${COACHING_MEMO_MAX_LENGTH}`}</p>
            </div>

            <div className="flex w-full items-start gap-[8px]">
                <button type="button" onClick={closeSheet} disabled={saveMutation.isPending} className={`${inputSheetCancelButtonClassName} disabled:cursor-default`}>취소</button>
                <button type="button" disabled={!isChanged || saveMutation.isPending} onClick={() => saveMutation.mutate(draft)} className={inputSheetSubmitButtonClassName}>저장하기</button>
            </div>
        </BottomSheet>
    );
}
