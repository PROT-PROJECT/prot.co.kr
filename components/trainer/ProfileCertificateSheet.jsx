'use client';

import {useEffect, useId, useRef, useState} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import {labelLargeClassName} from "@/components/app/commonClassNames";
import AppSelect from "@/components/app/AppSelect";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {bodyClassName, saveButtonClassName, sheetDimClassName, sheetPanelClassName, tertiaryTextClassName} from "@/components/trainer/profileClassNames";
import {CERTIFICATE_ISSUER_MAX_LENGTH, CERTIFICATE_NAME_MAX_LENGTH} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {getKstYear} from "@/lib/util/utils";

/*
 * 트레이너 프로필 편집의 자격증 바텀시트. Figma 자격증(1:8908), 다크(31:31180) 390x611 기준
 * Figma 프로토타입: 프로필 편집의 자격증 행이 띄운다. 화면 아래에 붙고(BOTTOM_CENTER) 아래에서 올라온다(MOVE_IN TOP, 0.3초, EASE_OUT)
 * 딤은 검정 45% 다. 손잡이, 손잡이 둘레, X 가 닫는다(CLOSE). 딤을 누르거나 아래로 끌어내려도 닫힌다 (BottomSheet)
 * 자격증 행의 X 는 Figma 연결이 없지만 지우기 표시라 그 자격증을 목록에서 뺀다
 * 취득연도, 추가하기, 연필은 Figma 에 누른 뒤 모습이 없어 정했다. 알림 문구, 취소와 수정하기 버튼, 1960년부터의 연도 목록까지 이대로 확정했다 (사용자 지시 12-08, 정해야할것 확정된 것 트레이너-9 일부)
 *   취득연도: 그려진 칸을 누르면 연도 목록 시트(AppSelect)가 이 시트 위에 올라온다 (가능시간 등록 시트와 같은 방식, 확정된 것 트레이너-4, 사용자 지시 12-10). 올해부터 1960년까지 최신순이다
 *     관리자는 네 자리 연도를 모두 넣을 수 있어서, 고치는 자격증이 1960년보다 이르면 그 해도 목록 끝에 넣는다
 *   추가하기: 자격증, 발행처를 적고 취득연도를 골라야 누를 수 있다. 입력한 자격증을 목록 끝에 더하고 입력칸을 비운다
 *   연필: 그 자격증을 입력칸에 불러오고, 추가하기 자리에 취소와 수정하기를 둔다. 수정하기는 그 자격증을 바꾸고, 취소는 바꾸지 않고 입력칸을 비운다
 *     받은 자격증과 이름, 발행처, 취득연도가 달라지면 서버처럼 인증을 풀고, 다시 같아지면 인증을 되살린다 (정해야할것 06-8). 고치는 중인 자격증을 X 로 지우면 입력칸도 비운다
 *   입력칸에 적은 자격증이 말없이 빠지지 않게, 저장하기나 다른 자격증 연필을 누를 때 다 채운 입력칸은 같이 반영하고, 덜 채운 입력칸은 알림을 띄우고 멈춘다
 *     반영하지 않으려면 자격증, 발행처 입력칸을 비우거나 취소를 누른다 (취득연도는 한 번 고르면 비울 수 없어서 보지 않는다)
 * 자격증, 발행처 입력칸은 비워두고 시작한다 (Figma 문구는 placeholder). 서버 최대 길이(50자)까지 적을 수 있다
 * 저장하기는 Figma 연결이 없다. 남긴 자격증을 프로필 편집 자격증 행에 반영하고 닫는다. 닫기로 닫으면 반영하지 않는다
 *   반영하는 목록은 서버가 돌려주는 순서(취득연도 최신순, 같은 해는 먼저 등록한 순)로 맞춘다. 자격증 행 값(첫 자격증 외)과 미리보기가 저장한 뒤와 같다
 * Figma 도 목록 높이를 고정하고 목록 안을 스크롤한다
 */

// PROT / Input / Patterns (Kind=Input 5). 테두리 1.381px 안쪽 여백 12px
const inputClassName = `h-[53.998px] rounded-[16.568px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[12px] font-semibold ${bodyClassName} ${primaryTextClassName} outline-none placeholder:text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;

// PROT / Controls (Kind=Add outline). 고치는 중의 수정하기도 같은 모양이다. Figma 글자 묶음은 위에서 15.75px 에 있다
// 다 채우기 전에는 프로필 편집 저장하기처럼 불투명도 40% 로 누를 수 없다 (세트에 Disabled 변형이 없다)
const outlineButtonClassName = 'flex h-[51.996px] cursor-pointer items-start justify-center rounded-[16.568px] border-[1.381px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] pt-[15.75px] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]';

const outlineButtonTextClassName = `font-bold whitespace-nowrap ${labelLargeClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`;

// 고치는 중의 취소. Figma 에 없어 수정하기와 같은 크기, 글자 자리에 취득연도 칸과 같은 회색 테두리로 그린다
const cancelButtonClassName = `flex h-[51.996px] cursor-pointer items-start justify-center rounded-[16.568px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.75px] font-bold whitespace-nowrap ${labelLargeClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

// 취득연도 목록의 가장 이른 해 (서버는 올해까지 네 자리 연도를 받는다)
const OLDEST_ACQUIRED_YEAR = 1960;

// 덜 채운 입력칸으로 저장하기나 다른 자격증 연필을 눌렀을 때의 알림. Figma 에 없는 문구다
const INCOMPLETE_INPUT_ALERT = {title: '자격증, 발행처, 취득연도를 모두 넣어주세요', description: '추가하거나 고치지 않으려면 입력칸을 비워주세요.'};

// 프로필 편집이 들고 있는 자격증 {key, id, name, issuer, acquired_year, verified_at, savedCertificate}
// 받은 자격증은 key 가 kept-{id} 이고 savedCertificate 에 받은 값을 둔다 (고친 뒤 인증을 남길지 받은 값과 견준다)
// 이 시트에서 더한 자격증은 key 가 new-{번호}이고 id, verified_at, savedCertificate 가 null 이다 (저장하면 id 없이 보내 서버가 새로 만든다)
export const toKeptCertificate = (certificate) => ({...certificate, key: `kept-${certificate.id}`, savedCertificate: certificate});

// 서버가 돌려주는 순서(취득연도 최신순, 같은 해는 id 순)로 맞춘다. 새 자격증은 저장하면 받은 자격증보다 큰 id 를 받아 같은 해의 뒤로 간다
// 받침이 있으면 '을', 없으면 '를'
const withObjectParticle = (word) => {
    const code = word.charCodeAt(word.length - 1) - 0xAC00;
    return `${word}${code >= 0 && code <= 11171 && code % 28 !== 0 ? '을' : '를'}`;
};

const sortCertificates = (certificates) => [...certificates].sort((first, second) => {
    const yearDifference = second.acquired_year - first.acquired_year;
    if (yearDifference !== 0) return yearDifference;
    if (first.id === null || second.id === null) return (first.id === null) - (second.id === null);
    return first.id - second.id;
});

// certificates: 지금 자격증 행에 반영된 자격증 (toKeptCertificate 모양), isOpen: 열림 여부, onClose: 닫기, onSave: 저장하기 (반영할 자격증 목록을 넘긴다)
export default function ProfileCertificateSheet({certificates, isOpen, onClose, onSave}) {
    const {openDialog, dialogProps} = useTrainerDialog();
    const [draftCertificates, setDraftCertificates] = useState(certificates);
    const [certificateName, setCertificateName] = useState('');
    const [issuer, setIssuer] = useState('');
    const [acquiredYear, setAcquiredYear] = useState(null);
    // 연필로 불러와 고치는 중인 자격증의 key. 새 자격증을 적는 중이면 null
    const [editingKey, setEditingKey] = useState(null);
    const newCertificateCountRef = useRef(0);
    const inputGroupRef = useRef(null);
    const titleId = useId();

    // 열 때마다 지금 자격증 목록과 빈 입력칸으로 보여준다
    useEffect(() => {
        if (!isOpen) return;
        setDraftCertificates(certificates);
        setCertificateName('');
        setIssuer('');
        setAcquiredYear(null);
        setEditingKey(null);
    }, [isOpen, certificates]);

    const trimmedName = certificateName.trim();
    const trimmedIssuer = issuer.trim();
    // 자격증, 발행처를 모두 비웠으면 적던 자격증이 없다고 본다. 취득연도는 한 번 고르면 비울 수 없어서(빈 항목은 고를 수 없다) 보지 않는다
    const isInputEmpty = trimmedName === '' && trimmedIssuer === '';
    const isInputFilled = trimmedName !== '' && trimmedIssuer !== '' && acquiredYear !== null;
    const currentYear = getKstYear(new Date());
    const editingCertificate = draftCertificates.find(certificate => certificate.key === editingKey);
    const editingYear = editingCertificate === undefined ? null : Number(editingCertificate.acquired_year);
    const acquiredYears = [
        ...Array.from({length: currentYear - OLDEST_ACQUIRED_YEAR + 1}, (_, index) => currentYear - index),
        ...(editingYear !== null && editingYear < OLDEST_ACQUIRED_YEAR ? [editingYear] : []),
    ];
    const acquiredYearOptions = acquiredYears.map(year => ({value: year, label: String(year)}));

    const clearInputs = () => {
        setCertificateName('');
        setIssuer('');
        setAcquiredYear(null);
        setEditingKey(null);
    };

    // 입력칸의 자격증을 반영한 목록. 고치는 중이면 그 자격증을 바꾸고, 아니면 목록 끝에 더한다
    const applyInput = (currentCertificates) => {
        const values = {name: trimmedName, issuer: trimmedIssuer, acquired_year: acquiredYear};

        if (editingKey === null) {
            newCertificateCountRef.current += 1;
            return [...currentCertificates, {key: `new-${newCertificateCountRef.current}`, id: null, verified_at: null, savedCertificate: null, ...values}];
        }

        return currentCertificates.map(certificate => {
            if (certificate.key !== editingKey) return certificate;

            const {savedCertificate} = certificate;
            const isSameAsSaved = savedCertificate !== null && savedCertificate.name === values.name && savedCertificate.issuer === values.issuer && Number(savedCertificate.acquired_year) === values.acquired_year;
            return {...certificate, ...values, verified_at: isSameAsSaved ? savedCertificate.verified_at : null};
        });
    };

    // 저장하기, 다른 자격증 연필 전에 입력칸을 반영한 목록. 비어 있으면 목록 그대로이고, 덜 채웠으면 알림을 띄우고 null 을 돌려준다
    const commitInput = () => {
        if (isInputEmpty) return draftCertificates;

        if (!isInputFilled) {
            showAlert(INCOMPLETE_INPUT_ALERT);
            return null;
        }

        return applyInput(draftCertificates);
    };

    // 추가하기, 수정하기
    const submitInput = () => {
        setDraftCertificates(applyInput(draftCertificates));
        clearInputs();
    };

    const startEditing = (certificateKey) => {
        const nextCertificates = commitInput();
        if (nextCertificates === null) return;

        // 고치던 자격증을 반영한 목록에서 꺼내야 방금 고친 값으로 불러온다
        const certificate = nextCertificates.find(nextCertificate => nextCertificate.key === certificateKey);
        setDraftCertificates(nextCertificates);
        setEditingKey(certificate.key);
        setCertificateName(certificate.name);
        setIssuer(certificate.issuer);
        setAcquiredYear(Number(certificate.acquired_year));
        // 자격증이 많아 입력칸이 목록 아래로 가려져 있으면 입력칸까지 내린다
        inputGroupRef.current.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    };

    // 지우기 전에 묻는다 (Figma 1836:37494)
    const removeCertificate = ({key, name}) => openDialog({
        title: '자격증을 삭제할까요?',
        description: `프로필에서 ${withObjectParticle(name)}\n삭제합니다.`,
        confirmLabel: '자격증 삭제',
        cancelLabel: '취소',
        onConfirm: () => {
            setDraftCertificates(current => current.filter(certificate => certificate.key !== key));
            if (key === editingKey) clearInputs();
        },
    });

    const saveCertificates = () => {
        const nextCertificates = commitInput();
        if (nextCertificates !== null) onSave(sortCertificates(nextCertificates));
    };

    return (
        <>
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName={sheetDimClassName} labelledBy={titleId} panelClassName={sheetPanelClassName}>
            <ProfileSheetHeader title="자격증" titleId={titleId} description="보유한 자격증을 등록하세요. 인증 시 프로필에 배지가 표시돼요." onClose={onClose}/>

            {/* PC 브라우저에서는 세로 스크롤바가 자격증 줄과 입력 칸 테두리에 붙어보여서, 마우스를 쓰는 기기(pointer: fine)에서만 스크롤바를 숨긴다 (사용자 지시 12-01). 휠, 터치패드로는 그대로 스크롤되고 휴대폰의 스크롤 표시는 그대로다 */}
            <div className="mx-[22px] mt-[18.79px] h-[415.15px] overflow-y-auto overscroll-contain pointer-fine:scrollbar-hidden">
                {/* 자격증 이름은 받은 값이나 적은 값이라 길면 연필, X 앞에서 줄바꿈한다 */}
                <ul>
                    {draftCertificates.map(certificate => (
                        <li key={certificate.key} className="relative border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pb-[14.43px] first:border-t-0 dark:border-[var(--prot-dark-border-default)]">
                            <p className={`pt-[13.57px] pr-[72.5px] font-extrabold ${bodyClassName} ${primaryTextClassName}`}>{certificate.name}</p>
                            <p className={`mt-[14.43px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{certificate.issuer}</p>
                            <p className={`-mt-[1px] font-normal ${bodySmallClassName} ${tertiaryTextClassName}`}>({certificate.acquired_year})</p>
                            {/* Figma 연필은 19px 상자 안에서 가운데보다 왼쪽 위에 그려져 있다 */}
                            <button type="button" onClick={() => startEditing(certificate.key)} aria-label="자격증 수정" className="absolute top-[21.5px] right-[41.5px] size-[18.998px] cursor-pointer before:absolute before:-inset-y-[12px] before:-left-[12px] before:-right-[8px]">
                                <ThemeImg className="absolute top-[3.165px] left-[2.377px] size-[13.457px] max-w-none" src="/images/trainer-profile/icon_pencil.svg" darkSrc="/images/trainer-profile/icon_pencil_dark.svg" width={13} height={13} alt=""/>
                            </button>
                            <button type="button" onClick={() => removeCertificate(certificate)} aria-label="자격증 삭제" className="absolute top-[21px] right-[5.004px] flex size-[20.006px] cursor-pointer items-center justify-center before:absolute before:-inset-y-[12px] before:-left-[8px] before:-right-[5px]">
                                <ThemeImg className="size-[11.837px] max-w-none flex-none" src="/images/trainer-profile/icon_delete.svg" darkSrc="/images/trainer-profile/icon_delete_dark.svg" width={12} height={12} alt=""/>
                            </button>
                        </li>
                    ))}
                </ul>

                {/* 입력 묶음 위 구분선은 밝은 시안에서 자격증 행 사이 선보다 진하다 */}
                <div ref={inputGroupRef} className="mt-[0.5px] border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-13)] pt-[22.2px] dark:border-[var(--prot-dark-border-default)]">
                    <input type="text" value={certificateName} onChange={event => setCertificateName(event.target.value)} maxLength={CERTIFICATE_NAME_MAX_LENGTH} placeholder="자격증 입력" aria-label="자격증 입력" className={`block w-full min-w-0 ${inputClassName}`}/>
                    <div className="mt-[9.992px] flex gap-[9.99px]">
                        <input type="text" value={issuer} onChange={event => setIssuer(event.target.value)} maxLength={CERTIFICATE_ISSUER_MAX_LENGTH} placeholder="발행처/발행기관" aria-label="발행처/발행기관" className={`block min-w-0 flex-1 ${inputClassName}`}/>
                        {/* PROT / Controls (Kind=Select year). 고른 연도는 입력칸 글자와 같은 색으로 그린다. 누르면 연도 목록 시트(AppSelect)가 이 시트 위에 올라온다 (사용자 지시 12-10) */}
                        <AppSelect title="취득연도" value={acquiredYear} options={acquiredYearOptions} onChange={setAcquiredYear} className="relative h-[53.998px] w-[128.01px] flex-none rounded-[16.568px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] text-left dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-background-secondary)]">
                            <span className={`absolute top-[calc(50%-0.42px)] left-[11.19px] -translate-y-1/2 font-semibold whitespace-nowrap ${labelLargeClassName} ${acquiredYear === null ? tertiaryTextClassName : primaryTextClassName}`}>{acquiredYear ?? '취득연도'}</span>
                            <ThemeImg className="absolute top-1/2 left-[84.41px] size-[27.614px] max-w-none -translate-y-1/2" src="/images/trainer-profile/icon_chevron_down.svg" darkSrc="/images/trainer-profile/icon_chevron_down_dark.svg" width={28} height={28} alt=""/>
                        </AppSelect>
                    </div>
                    {editingKey === null ? (
                        <button type="button" onClick={submitInput} disabled={!isInputFilled} className={`mt-[10.012px] w-full ${outlineButtonClassName}`}>
                            {/* Figma 글자 묶음은 가운데보다 0.42px 오른쪽에 있다 */}
                            <span className="relative left-[0.42px] flex items-center gap-[var(--prot-shared-itemspacing-10,10px)]">
                                <span className="relative size-[10.502px] flex-none">
                                    <Img className="absolute -top-[0.976px] -left-[0.976px] size-[12.453px] max-w-none" src="/images/trainer-profile/icon_add.svg" width={12} height={12} alt=""/>
                                </span>
                                <span className={outlineButtonTextClassName}>추가하기</span>
                            </span>
                        </button>
                    ) : (
                        // 버튼 폭은 가능시간 등록 시트의 취소, 등록 완료 비율(121.45 : 216.55)대로 나눈다
                        <div className="mt-[10.012px] grid grid-cols-[121.45fr_216.55fr] gap-[9.99px]">
                            <button type="button" onClick={clearInputs} className={`min-w-0 ${cancelButtonClassName}`}>취소</button>
                            <button type="button" onClick={submitInput} disabled={!isInputFilled} className={`min-w-0 ${outlineButtonClassName}`}>
                                <span className={outlineButtonTextClassName}>수정하기</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="px-[22px] pt-[16px] pb-[22px]">
                <button type="button" onClick={saveCertificates} className={`w-full ${saveButtonClassName}`}>저장하기</button>
            </div>
        </BottomSheet>
        <TrainerDialog {...dialogProps}/>
        </>
    );
}
