'use client';

import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useAuth from "@/hooks/useAuth";
import {showAlert} from "@/lib/util/dialog";
import {copyToClipboard} from "@/lib/util/utils";

// 회원 추가의 회원에게 코드 공유 카드. Figma 회원추가(1:11997), 다크(31:27671)
// 내 코드는 저장된 트레이너 내 정보(useAuth('trainer') 의 user)의 trainer_code 다 (설계 11 프론트 연동 5). 센터와 상관없는 트레이너 코드라 센터가 없어도 그린다
// 복사는 기기 클립보드(navigator.clipboard)에 넣는다
// 복사하면 '내 코드를 복사했어요' 창(Figma 1838:16926)을 띄우고, 복사하지 못하면 코드를 직접 알려 달라고 알린다

// 복사 (PROT / Badge Kind=Quiet, Size=Small). Figma 수정본은 41x37, 글자가 Label small SemiBold(12px)다. 고정 문구라 Figma 폭을 그대로 쓴다
const copyButtonClassName = `flex h-[37px] w-[41px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[7px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] ${primaryTextClassName}`;

export default function TrainerCodeCard() {
    const {user: me, isAuthenticated} = useAuth('trainer');
    // 하이드레이션 전에는 서버와 같게 저장된 내 정보가 없다고 보고 코드 자리를 막대로 그린다
    const isLoading = !isAuthenticated;
    const {openDialog, dialogProps} = useTrainerDialog();

    const copyCode = async () => {
        const isCopied = await copyToClipboard(me.trainer_code);
        if (!isCopied) return showAlert({title: '코드를 복사하지 못했어요. 코드를 직접 알려 주세요'});

        openDialog({title: '내 코드를 복사했어요', description: `${me.trainer_code}${/[LMNR013678]$/i.test(me.trainer_code) ? '을' : '를'} 회원에게 전달해 주세요.\n회원 앱의 트레이너 탭에서 등록할 수 있어요.`, confirmLabel: '확인'});
    };

    return (
        <>
        {/* PROT / Card (Kind=Schedule 82). 테두리가 있어서 출력의 여백 대체값이 아니라 변수 이름의 값(위 15.961px, 옆, 아래 13.571px)을 쓴다 */}
        <section aria-busy={isLoading || undefined} className={`mt-[2.59px] flex flex-col gap-[var(--prot-shared-itemspacing-12,12px)] px-[13.571px] pt-[15.961px] pb-[13.571px] ${cardClassName}`}>
            <div className="flex items-center gap-[var(--prot-shared-itemspacing-12,12px)]">
                {/* PROT / Icon Button (Kind=Icon Button 33). 다크 시안은 바탕이 진하고 아이콘이 회색이다 */}
                <span className="flex size-[38px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-12,12px)] bg-[var(--prot-color-surface-canvas)] p-[10px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <ThemeImg className="flex-none" src="/images/trainer-users/icon_link.svg" darkSrc="/images/trainer-users/icon_link_dark.svg" width={18} height={18} alt=""/>
                </span>
                <h3 className={`min-w-0 flex-1 font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>회원에게 코드 공유</h3>
                                {/* 코드를 받기 전에는 누를 수 없다 */}
                <button type="button" disabled={isLoading} onClick={copyCode} className={copyButtonClassName}>복사</button>
            </div>

            <div className="flex flex-col gap-[var(--prot-shared-itemspacing-4,4px)]">
                <p className={`font-bold ${captionClassName} ${secondaryTextClassName}`}>내 코드</p>
                {/* 코드는 밝은 시안에서 강조색, 다크 시안에서 기본 글자색이다. 받기 전에는 코드(24px 글자, 32px 줄) 자리를 막대로 그린다 */}
                {isLoading && <Skeleton className="my-[4px] h-[24px] w-[88px] rounded-[6px]"/>}
                {!isLoading && (
                    <p className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{me.trainer_code}</p>
                )}
                <p className={`pt-[1.46px] pb-[0.54px] font-normal ${captionClassName} ${secondaryTextClassName}`}>
                    회원앱 → 트레이너 → 우측 상단의 + 아이콘<br/>
                    코드 입력 후 등록 완료
                </p>
            </div>
        </section>
        {/* 카드의 그림자 필터가 고정 위치의 기준이 되어 창은 카드 밖에 둔다 */}
        <TrainerDialog {...dialogProps}/>
        </>
    );
}
