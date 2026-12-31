'use client';

import {useId} from "react";
import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {disabledPrimaryButtonClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {StateModalHeading, modalButtonClassName, modalPrimaryButtonClassName, stateModalButtonRowClassName, stateModalPanelClassName} from "@/components/app/DoneModalParts";
import {handOverVerifiedContact} from "@/hooks/useContactVerification";
import {SOCIAL_PROVIDERS, startSocialLogin} from "@/lib/util/socialLogin";
import {formatKoreanDate} from "@/lib/util/utils";

// 로그인 결과 모달. 가입 정보 없음(not_registered, Figma 수정본 가입정보없음_모달 1:15535, 다크 31:21958)과 탈퇴한 계정(withdrawn, Figma 수정본 계정복구_모달 1:15517, 다크 31:21942) 342px 기준
// 수정본 모달 틀(DoneModalParts)이고, 제목과 설명 사이만 8px 다
// 두 프레임에 딤이 없고 프로토타입 연결도 없어서, 딤은 같은 가운데 확인 모달인 회원탈퇴_modal(1:5674) 과 같이 검정 65% 로 두고 누르면 닫힌다

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const backButtonClassName = `${modalButtonClassName} ${secondaryButtonClassName}`;

const confirmButtonClassName = `${modalButtonClassName} ${modalPrimaryButtonClassName}`;

// 72px 원 아이콘. 밝은 화면은 붉은 그라데이션 원에 흰 아이콘, 다크는 회색 원에 회색 아이콘이다
// src, darkSrc: 아이콘 그림, iconSize: 아이콘 크기 (물음표 68, 복구 36)
export function ResultBadge({src, darkSrc, iconSize}) {
    return (
        <span className="flex size-[72px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-72,72px)] bg-[linear-gradient(135deg,#f54336_0%,#d62c20_100%)] shadow-[0px_12px_28px_0px_rgba(245,67,54,0.25)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] dark:shadow-none">
            <ThemeImg className="flex-none" src={src} darkSrc={darkSrc} width={iconSize} height={iconSize} alt=""/>
        </span>
    );
}

// 가입 정보 없음. 회원가입은 인증을 마친 번호를 sessionStorage 로 넘긴다 (주소에 실으면 요청 주소와 방문 기록에 번호가 남는다)
// 서버가 로그인에서 인증을 소비하지 않아 회원가입에서 인증번호를 다시 받지 않는다
// 트레이너앱 로그인도 같은 모달을 띄우고 트레이너 가입으로 보낸다 (signUpPath)
// isOpen: 열림 여부, onClose: 닫기, contact: 인증을 마친 휴대폰 번호 (숫자만), signUpPath: [회원가입] 이 갈 가입 화면 (기본은 회원가입)
// socialProvider: 이 기기에서 로그인한 적 있는 간편 로그인 (회원앱만). 그 방법으로 로그인하면 인증한 번호를 그 계정에 저장한다. 시안이 없는 예비 화면이다
export function NotRegisteredModal({isOpen, onClose, contact, signUpPath = '/sign-up', socialProvider = null}) {
    const titleId = useId();

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            <ResultBadge src="/images/app-sign-in/icon_question.svg" darkSrc="/images/app-sign-in/icon_question_dark.svg" iconSize={68}/>
            <StateModalHeading titleId={titleId} title="가입된 정보가 없어요" gapClassName="gap-[8px]">휴대번호로 가입하여 프로티를 시작해주세요!</StateModalHeading>

            {socialProvider && (
                <div className="flex w-full flex-col items-center gap-[8px]">
                    <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>{SOCIAL_PROVIDERS[socialProvider].name}로 로그인한 적이 있어요</p>
                    <button type="button" onClick={() => startSocialLogin(socialProvider, {contact})} className={`w-full ${backButtonClassName}`}>{SOCIAL_PROVIDERS[socialProvider].name}로 로그인</button>
                </div>
            )}

            <div className={stateModalButtonRowClassName}>
                <button type="button" onClick={onClose} className={backButtonClassName}>뒤로가기</button>
                {/* 로그인 화면을 기록에서 바꿔(replace) 가입 화면으로 간다. 가입을 마치면 가입 화면도 바꿔서(login replace), 가입 뒤 뒤로가기로 로그인 화면에 돌아오지 않는다 */}
                <Link href={signUpPath} replace onClick={() => handOverVerifiedContact(contact)} className={confirmButtonClassName}>회원가입</Link>
            </div>
        </CenterModal>
    );
}

// 탈퇴한 계정. 탈퇴 뒤 7일 안이면 복구할 수 있고, 그동안 같은 번호로 재가입할 수 없다 (00-10, 01 계정 복구. 기간은 Figma 문구에 맞춰 7일)
// 카드는 탈퇴한 계정의 닉네임(없으면 성함), 가입일, 탈퇴할 때 센터다 (서버 withdrawn_user). 센터가 없으면 가입일만 보인다
// Figma 가입일 줄의 가운뎃점 구분은 쉼표로 쓴다 (마이 센터 줄, 정해야할것 연동-6 과 같다)
// isOpen: 열림 여부, onClose: 닫기, withdrawnUser: 서버 withdrawn_user, onRestore: 복구하기를 눌렀을 때, isRestoring: 복구 요청 중인지
export function AccountRestoreModal({isOpen, onClose, withdrawnUser, onRestore, isRestoring, description = '회원 탈퇴 후 7일 동안 재가입할 수 없어요', restoreLabel = '복구하기', closeLabel = '뒤로가기'}) {
    const titleId = useId();

    return (
        <CenterModal isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={stateModalPanelClassName}>
            <ResultBadge src="/images/app-sign-in/icon_history_restore.svg" darkSrc="/images/app-sign-in/icon_history_restore_dark.svg" iconSize={36}/>
            <StateModalHeading titleId={titleId} title="기존 계정을 복구할까요?" gapClassName="gap-[8px]">{description}</StateModalHeading>

            {/* 닫는 동안에도 카드가 남게 쓰는 쪽은 마지막 계정 값을 그대로 넘긴다. 처음 열기 전에는 값이 없어 그리지 않는다 */}
            {withdrawnUser && (
                <div className="w-full rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-surface-canvas)] px-[20px] pt-[16px] pb-[12.33px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <p className={`truncate font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{withdrawnUser.nickname ?? withdrawnUser.name}</p>
                    <p className={`-mt-[1px] truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>
                        {`${formatKoreanDate(withdrawnUser.created_at)} 가입${withdrawnUser.center_name ? `, ${withdrawnUser.center_name}` : ''}`}
                    </p>
                    {withdrawnUser.restorable_until && (
                        <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{`복구 기한 ${formatKoreanDate(withdrawnUser.restorable_until)}`}</p>
                    )}
                </div>
            )}

            <div className={stateModalButtonRowClassName}>
                <button type="button" onClick={onClose} className={backButtonClassName}>{closeLabel}</button>
                <button type="button" onClick={onRestore} disabled={isRestoring} className={`${modalButtonClassName} disabled:cursor-default ${isRestoring ? disabledPrimaryButtonClassName : modalPrimaryButtonClassName}`}>{restoreLabel}</button>
            </div>
        </CenterModal>
    );
}
