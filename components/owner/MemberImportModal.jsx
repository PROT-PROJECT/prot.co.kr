'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {OwnerFormModalHeader} from "@/components/owner/OwnerFormModalParts";
import {borderColorClassName, bodySmallClassName, brandTextClassName, captionClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";
import {downloadMemberImportTemplate, readMemberImportFile} from "@/lib/util/memberImportFile";

// 회원 엑셀 일괄 등록. 대표 웹과 관리자 웹이 같이 쓴다. Figma 시안이 없어 만든 예비 시안이다
// 파일을 고르면 서버가 저장하지 않고 검사한 결과(dry_run)를 보여 주고, 등록을 누르면 같은 행을 저장한다

const buttonClassName = `flex h-[33.41px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] border px-[12px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${labelSmallClassName}`;
const lineButtonClassName = `${buttonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
const primaryButtonClassName = `${buttonClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const textClassName = `break-keep ${captionClassName} ${secondaryTextClassName}`;

const statusOrder = ['ERROR', 'NEW', 'SKIP'];

const statusTexts = {
    NEW: {preview: '등록', saved: '등록됨', className: primaryTextClassName},
    SKIP: {preview: '건너뜀', saved: '건너뜀', className: tertiaryTextClassName},
    ERROR: {preview: '오류', saved: '오류', className: brandTextClassName},
};

const consentQueryKey = ['owner', 'memberImportConsent'];

// PROT 팀이 대신 등록하려면 대표의 처리위탁 동의가 먼저다. 문구를 바꾸면 서버의 MemberImportController.VERSION 도 올린다
export function MemberImportConsent({isOpen}) {
    const queryClient = useQueryClient();
    const consentQuery = useQuery({queryKey: consentQueryKey, queryFn: async () => (await ownerCenterUsersApi.importConsent()).data.data, enabled: isOpen});
    const saveMutation = useMutation({
        mutationFn: agreed => ownerCenterUsersApi.saveImportConsent({agreed}),
        onSuccess: response => queryClient.setQueryData(consentQueryKey, response.data.data),
    });

    if (!consentQuery.isSuccess) return null;
    const isAgreed = consentQuery.data.agreed_at !== null;

    return (
        <div className={`flex items-start gap-[12px] border-t-[0.571px] px-[20px] py-[14px] ${borderColorClassName}`}>
            <p className={`min-w-0 flex-1 ${textClassName}`}>
                <strong className={`block ${primaryTextClassName}`}>PROT 팀에 등록 맡기기</strong>
                회원 이름, 휴대폰 번호, 남은 이용권 정보를 PROT 에 전달해 등록 업무를 맡기는 데(개인정보 처리위탁) 동의해요. 등록 목적으로만 쓰며 동의는 언제든 거둘 수 있어요.
                {isAgreed && <span className="block">{consentQuery.data.agreed_at.slice(0, 10)} 동의함</span>}
            </p>
            <button type="button" onClick={() => saveMutation.mutate(!isAgreed)} disabled={saveMutation.isPending} className={lineButtonClassName}>
                {isAgreed ? '동의 거두기' : '동의하기'}
            </button>
        </div>
    );
}

// isOpen, onClose, onImport(body): 서버 호출, onImported: 저장한 뒤
// scopeKey: 등록할 지점. 바뀌면 앞의 검사 결과를 버리고, 빈 값이면 파일을 고를 수 없다
// header: 파일 고르기 위에 두는 것(관리자의 센터 고르기), footer: 결과 아래에 두는 것(대표의 대행 동의)
export default function MemberImportModal({isOpen, onClose, onImport, onImported, scopeKey, header = null, footer = null}) {
    const titleId = useId();
    const [result, setResult] = useState(null);
    const [fileError, setFileError] = useState(null);
    const sendMutation = useMutation({
        mutationFn: async ({file, dryRun}) => {
            const response = await onImport({rows: JSON.stringify(file.rows), dry_run: dryRun});
            return {...file, data: response.data.data};
        },
        onSuccess: next => {
            setResult(next);
            if (!next.data.dry_run) onImported();
        },
    });

    const selectFile = async event => {
        const [file] = event.target.files;
        event.target.value = '';
        if (!file) return;

        setResult(null);
        setFileError(null);
        try {
            const parsed = await readMemberImportFile(file);
            sendMutation.mutate({file: {...parsed, scopeKey, fileName: file.name}, dryRun: true});
        } catch (error) {
            setFileError(error.message);
        }
    };

    const close = () => {
        setResult(null);
        setFileError(null);
        onClose();
    };

    const shown = result !== null && result.scopeKey === scopeKey ? result : null;
    const isSaved = shown !== null && !shown.data.dry_run;
    const counts = shown?.data.counts;
    const rows = shown ? [...shown.data.rows].sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)) : [];

    return (
        <CenterModal isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.45)]" panelClassName={`!max-w-[640px] rounded-[18px] ${surfaceClassName}`} sidePaddingClassName="px-[24px] !max-w-none" labelledBy={titleId}>
            <OwnerFormModalHeader titleId={titleId} title="회원 엑셀 일괄 등록" onClose={close}/>

            <div className="flex flex-col gap-[12px] px-[20px] py-[16px]">
                <p className={textClassName}>
                    지금 쓰는 곳의 남은 이용일과 PT 횟수를 옮겨요. 결제·매출에는 잡히지 않으니 새로 결제한 회원은 &lsquo;회원 추가&rsquo;로 등록해 주세요.
                    이름, 휴대폰 번호, 시작일(2026-01-31)은 꼭 적고, PT 는 트레이너 휴대폰 번호와 남은 횟수를 같이 적어 주세요.
                </p>
                {header}
                <div className="flex flex-wrap items-center gap-[8px]">
                    <button type="button" onClick={downloadMemberImportTemplate} className={lineButtonClassName}>양식 내려받기</button>
                    <label className={`${lineButtonClassName} focus-within:outline-2 ${scopeKey ? '' : 'pointer-events-none opacity-50'}`}>
                        파일 고르기 (.xlsx, .csv)
                        <input type="file" accept=".xlsx,.csv" onChange={selectFile} disabled={!scopeKey || sendMutation.isPending} className="sr-only"/>
                    </label>
                    {shown && <span className={`min-w-0 truncate ${textClassName}`}>{shown.fileName}</span>}
                </div>

                <div aria-live="polite">
                    {fileError && <p className={`break-keep ${bodySmallClassName} ${brandTextClassName}`}>{fileError}</p>}
                    {sendMutation.isPending && <p className={textClassName}>확인하고 있어요.</p>}
                    {shown && (
                        <p className={`font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>
                            {isSaved ? `${counts.new}건 등록 완료` : `등록 ${counts.new}건`} · 건너뜀 {counts.skip}건 · 오류 {counts.error}건
                        </p>
                    )}
                </div>

                {shown && (
                    <div className={`max-h-[280px] overflow-auto rounded-[10px] border ${borderColorClassName}`}>
                        <table className={`w-full text-left ${captionClassName} ${primaryTextClassName}`}>
                            <thead className={`sticky top-0 ${surfaceClassName}`}>
                                <tr>
                                    {['줄', '이름', '결과', '내용'].map(label => <th key={label} scope="col" className="px-[10px] py-[8px] font-bold whitespace-nowrap">{label}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map(row => (
                                    <tr key={row.row} className={`border-t-[0.571px] ${borderColorClassName}`}>
                                        <td className="px-[10px] py-[6px]">{shown.lineNumbers[row.row - 1]}</td>
                                        <td className="px-[10px] py-[6px] whitespace-nowrap">{row.name}</td>
                                        <td className={`px-[10px] py-[6px] font-semibold whitespace-nowrap ${statusTexts[row.status].className}`}>{statusTexts[row.status][isSaved ? 'saved' : 'preview']}</td>
                                        <td className="px-[10px] py-[6px] break-keep">{row.message}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="flex justify-end gap-[6px]">
                    <button type="button" onClick={close} className={lineButtonClassName}>{isSaved ? '닫기' : '취소'}</button>
                    {shown && !isSaved && (
                        <button type="button" onClick={() => sendMutation.mutate({file: shown, dryRun: false})} disabled={counts.new === 0 || sendMutation.isPending} className={primaryButtonClassName}>
                            {counts.new}건 등록
                        </button>
                    )}
                </div>
            </div>

            {footer}
        </CenterModal>
    );
}
