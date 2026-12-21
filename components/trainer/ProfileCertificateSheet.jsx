'use client';

import {useEffect, useId, useRef, useState} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import {labelLargeClassName} from "@/components/app/commonClassNames";
import AppSelect from "@/components/app/AppSelect";
import ProfileSheetHeader from "@/components/trainer/ProfileSheetHeader";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {bodyClassName, saveButtonClassName, sheetDimClassName, sheetPanelClassName, tertiaryTextClassName} from "@/components/trainer/profileClassNames";
import {CERTIFICATE_ISSUER_MAX_LENGTH, CERTIFICATE_NAME_MAX_LENGTH} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {getKstYear} from "@/lib/util/utils";

const inputClassName = `h-[53.998px] rounded-[16.568px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[12px] font-semibold ${bodyClassName} ${primaryTextClassName} outline-none placeholder:text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;

const outlineButtonClassName = 'flex h-[51.996px] cursor-pointer items-start justify-center rounded-[16.568px] border-[1.381px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] pt-[15.75px] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]';

const outlineButtonTextClassName = `font-bold whitespace-nowrap ${labelLargeClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`;

const cancelButtonClassName = `flex h-[51.996px] cursor-pointer items-start justify-center rounded-[16.568px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.75px] font-bold whitespace-nowrap ${labelLargeClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

const OLDEST_ACQUIRED_YEAR = 1960;

const INCOMPLETE_INPUT_ALERT = {title: '자격증, 발행처, 취득연도를 모두 넣어주세요', description: '추가하거나 고치지 않으려면 입력칸을 비워주세요.'};

export const toKeptCertificate = (certificate) => ({...certificate, key: `kept-${certificate.id}`, savedCertificate: certificate});

const sortCertificates = (certificates) => [...certificates].sort((first, second) => {
    const yearDifference = second.acquired_year - first.acquired_year;
    if (yearDifference !== 0) return yearDifference;
    if (first.id === null || second.id === null) return (first.id === null) - (second.id === null);
    return first.id - second.id;
});

export default function ProfileCertificateSheet({certificates, isOpen, onClose, onSave}) {
    const [draftCertificates, setDraftCertificates] = useState(certificates);
    const [certificateName, setCertificateName] = useState('');
    const [issuer, setIssuer] = useState('');
    const [acquiredYear, setAcquiredYear] = useState(null);
    const [editingKey, setEditingKey] = useState(null);
    const newCertificateCountRef = useRef(0);
    const inputGroupRef = useRef(null);
    const titleId = useId();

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

    const commitInput = () => {
        if (isInputEmpty) return draftCertificates;

        if (!isInputFilled) {
            showAlert(INCOMPLETE_INPUT_ALERT);
            return null;
        }

        return applyInput(draftCertificates);
    };

    const submitInput = () => {
        setDraftCertificates(applyInput(draftCertificates));
        clearInputs();
    };

    const startEditing = (certificateKey) => {
        const nextCertificates = commitInput();
        if (nextCertificates === null) return;

        const certificate = nextCertificates.find(nextCertificate => nextCertificate.key === certificateKey);
        setDraftCertificates(nextCertificates);
        setEditingKey(certificate.key);
        setCertificateName(certificate.name);
        setIssuer(certificate.issuer);
        setAcquiredYear(Number(certificate.acquired_year));
        inputGroupRef.current.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    };

    const removeCertificate = (certificateKey) => {
        setDraftCertificates(draftCertificates.filter(certificate => certificate.key !== certificateKey));
        if (certificateKey === editingKey) clearInputs();
    };

    const saveCertificates = () => {
        const nextCertificates = commitInput();
        if (nextCertificates !== null) onSave(sortCertificates(nextCertificates));
    };

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} dimClassName={sheetDimClassName} labelledBy={titleId} panelClassName={sheetPanelClassName}>
            <ProfileSheetHeader title="자격증" titleId={titleId} description="보유한 자격증을 등록하세요. 인증 시 프로필에 배지가 표시돼요." onClose={onClose}/>

            <div className="mx-[22px] mt-[18.79px] h-[415.15px] overflow-y-auto overscroll-contain pointer-fine:scrollbar-hidden">
                <ul>
                    {draftCertificates.map(certificate => (
                        <li key={certificate.key} className="relative border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pb-[14.43px] first:border-t-0 dark:border-[var(--prot-dark-border-default)]">
                            <p className={`pt-[13.57px] pr-[72.5px] font-extrabold ${bodyClassName} ${primaryTextClassName}`}>{certificate.name}</p>
                            <p className={`mt-[14.43px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{certificate.issuer}</p>
                            <p className={`-mt-[1px] font-normal ${bodySmallClassName} ${tertiaryTextClassName}`}>({certificate.acquired_year})</p>
                            <button type="button" onClick={() => startEditing(certificate.key)} aria-label="자격증 수정" className="absolute top-[21.5px] right-[41.5px] size-[18.998px] cursor-pointer before:absolute before:-inset-y-[12px] before:-left-[12px] before:-right-[8px]">
                                <ThemeImg className="absolute top-[3.165px] left-[2.377px] size-[13.457px] max-w-none" src="/images/trainer-profile/icon_pencil.svg" darkSrc="/images/trainer-profile/icon_pencil_dark.svg" width={13} height={13} alt=""/>
                            </button>
                            <button type="button" onClick={() => removeCertificate(certificate.key)} aria-label="자격증 삭제" className="absolute top-[21px] right-[5.004px] flex size-[20.006px] cursor-pointer items-center justify-center before:absolute before:-inset-y-[12px] before:-left-[8px] before:-right-[5px]">
                                <ThemeImg className="size-[11.837px] max-w-none flex-none" src="/images/trainer-profile/icon_delete.svg" darkSrc="/images/trainer-profile/icon_delete_dark.svg" width={12} height={12} alt=""/>
                            </button>
                        </li>
                    ))}
                </ul>

                <div ref={inputGroupRef} className="mt-[0.5px] border-t-[0.789px] border-[var(--prot-color-supporting-0f172a-alpha-13)] pt-[22.2px] dark:border-[var(--prot-dark-border-default)]">
                    <input type="text" value={certificateName} onChange={event => setCertificateName(event.target.value)} maxLength={CERTIFICATE_NAME_MAX_LENGTH} placeholder="자격증 입력" aria-label="자격증 입력" className={`block w-full min-w-0 ${inputClassName}`}/>
                    <div className="mt-[9.992px] flex gap-[9.99px]">
                        <input type="text" value={issuer} onChange={event => setIssuer(event.target.value)} maxLength={CERTIFICATE_ISSUER_MAX_LENGTH} placeholder="발행처/발행기관" aria-label="발행처/발행기관" className={`block min-w-0 flex-1 ${inputClassName}`}/>
                        <AppSelect title="취득연도" value={acquiredYear} options={acquiredYearOptions} onChange={setAcquiredYear} className="relative h-[53.998px] w-[128.01px] flex-none rounded-[16.568px] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] text-left dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-background-secondary)]">
                            <span className={`absolute top-[calc(50%-0.42px)] left-[11.19px] -translate-y-1/2 font-semibold whitespace-nowrap ${labelLargeClassName} ${acquiredYear === null ? tertiaryTextClassName : primaryTextClassName}`}>{acquiredYear ?? '취득연도'}</span>
                            <ThemeImg className="absolute top-1/2 left-[84.41px] size-[27.614px] max-w-none -translate-y-1/2" src="/images/trainer-profile/icon_chevron_down.svg" darkSrc="/images/trainer-profile/icon_chevron_down_dark.svg" width={28} height={28} alt=""/>
                        </AppSelect>
                    </div>
                    {editingKey === null ? (
                        <button type="button" onClick={submitInput} disabled={!isInputFilled} className={`mt-[10.012px] w-full ${outlineButtonClassName}`}>
                            <span className="relative left-[0.42px] flex items-center gap-[var(--prot-shared-itemspacing-10,10px)]">
                                <span className="relative size-[10.502px] flex-none">
                                    <Img className="absolute -top-[0.976px] -left-[0.976px] size-[12.453px] max-w-none" src="/images/trainer-profile/icon_add.svg" width={12} height={12} alt=""/>
                                </span>
                                <span className={outlineButtonTextClassName}>추가하기</span>
                            </span>
                        </button>
                    ) : (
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
    );
}
