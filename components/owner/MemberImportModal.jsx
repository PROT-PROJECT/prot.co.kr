'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import {OwnerFormModalHeader} from "@/components/owner/OwnerFormModalParts";
import {borderColorClassName, bodySmallClassName, captionClassName, labelClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";
import {downloadMemberImportTemplate, readMemberImportFile} from "@/lib/util/memberImportFile";

// 회원 엑셀 일괄 등록. 대표 웹과 관리자 웹이 같이 쓴다. Figma 회원 관리 / 엑셀 일괄 등록 (2059-17054)의 "기존 회원 옮기기" 흐름이다
// 파일을 고르고 미리보기를 누르면 서버가 저장하지 않고 검사한 결과(dry_run)를 보여 주고, 등록을 누르면 같은 행을 저장한다
// 시안의 "새 회원 등록"(결제 금액과 매출 확인 단계)은 서버가 지원하지 않아 그리지 않았다. 미리보기 표의 트레이너 이름, 원래 결제일, 결제 금액 칸도 서버가 받는 값이 아니라 뺐다

// 다크의 강조 글자도 시안(2060-19934)처럼 빨강
const brandTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]';
const buttonClassName = `flex h-[33.41px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] border px-[12px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${labelSmallClassName}`;
const lineButtonClassName = `${buttonClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;
const primaryButtonClassName = `${buttonClassName} border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

const textClassName = `break-keep ${captionClassName} ${secondaryTextClassName}`;

const statusOrder = ['ERROR', 'NEW', 'SKIP'];

const statusTexts = {
    NEW: {preview: '등록 가능', saved: '등록됨', badgeClassName: `bg-[rgba(15,23,42,0.06)] dark:bg-[rgba(255,255,255,0.08)] ${primaryTextClassName}`},
    SKIP: {preview: '중복 제외', saved: '중복 제외', badgeClassName: `bg-[rgba(15,23,42,0.06)] dark:bg-[rgba(255,255,255,0.08)] ${tertiaryTextClassName}`},
    ERROR: {preview: '수정 필요', saved: '수정 필요', badgeClassName: `bg-[rgba(245,67,54,0.1)] ${brandTextClassName}`},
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
// scopeKey: 등록할 지점. 바뀌면 앞의 파일과 검사 결과를 버리고, 빈 값이면 파일을 고를 수 없다
// onLink: 있으면 결과에 [일괄 연동으로 이동] 을 둔다 (일괄 연동이 같은 화면에 있는 대표 회원 관리). 누르면 창을 닫고 부른다
// header: 파일 고르기 위에 두는 것(관리자의 센터 고르기), footer: 결과 아래에 두는 것(대표의 대행 동의)
// scopeLabel: 등록할 지점의 이름. 있으면 미리보기와 결과에도 보여 준다 (관리자가 어느 센터에 등록하는지 확인하고 확정하도록)
export default function MemberImportModal({isOpen, onClose, onImport, onImported, scopeKey, scopeLabel = null, header = null, footer = null, onLink = null}) {
    const titleId = useId();
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [fileError, setFileError] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const sendMutation = useMutation({
        mutationFn: async ({dryRun}) => {
            const response = await onImport({rows: JSON.stringify(file.rows), dry_run: dryRun});
            return {file, data: response.data.data};
        },
        onSuccess: next => {
            setResult(next);
            if (!next.data.dry_run) onImported();
        },
    });

    const readFile = async chosen => {
        if (!chosen) return;

        setResult(null);
        setFile(null);
        setFileError(null);
        try {
            setFile({...(await readMemberImportFile(chosen)), scopeKey, fileName: chosen.name});
        } catch (error) {
            setFileError(error.message);
        }
    };

    const selectFile = event => {
        const [chosen] = event.target.files;
        event.target.value = '';
        readFile(chosen);
    };

    const dropFile = event => {
        event.preventDefault();
        setIsDragging(false);
        if (scopeKey && !sendMutation.isPending) readFile(event.dataTransfer.files[0]);
    };

    const reset = () => {
        setFile(null);
        setResult(null);
        setFileError(null);
    };

    const close = () => {
        reset();
        onClose();
    };

    const shownFile = file !== null && file.scopeKey === scopeKey ? file : null;
    const shown = result !== null && result.file === shownFile ? result : null;
    const isSaved = shown !== null && !shown.data.dry_run;
    const counts = shown?.data.counts;
    const rows = shown ? [...shown.data.rows].sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)) : [];
    const memberCount = shown ? new Set(shown.data.rows.filter(row => row.status === 'NEW').map(row => normalizeContact(shown.file.rows[row.row - 1].contact))).size : 0;
    // 결과 화면에는 안내할 것이 있는 줄만 남긴다: 건너뛰거나 고쳐야 하는 줄, 등록은 했지만 서버가 안내 문구를 붙인 줄(PT 정산 금액 0원 등)
    const noticeRows = rows.filter(row => row.status !== 'NEW' || row.message);
    const panelWidthClassName = shown !== null && (!isSaved || noticeRows.length > 0) ? '!max-w-[760px]' : shown === null && header === null ? '!max-w-[640px]' : '!max-w-[520px]';

    return (
        <CenterModal isOpen={isOpen} onClose={close} dimClassName="bg-[rgba(0,0,0,0.45)]" panelClassName={`${panelWidthClassName} rounded-[18px] ${surfaceClassName}`} sidePaddingClassName="px-[24px] !max-w-none" labelledBy={titleId}>
            <OwnerFormModalHeader titleId={titleId} title={isSaved ? '등록 결과' : shown ? '등록 전 미리보기' : '엑셀 일괄 등록'} onClose={close}/>

            {shown === null && (
                <div className="flex flex-col gap-[20px] px-[24px] py-[20px]">
                    <section>
                        <h3 className={sectionLabelClassName}>등록 방식</h3>
                        <div className={`mt-[8px] grid gap-[10px] ${header === null ? 'grid-cols-2' : ''}`}>
                            <div className="flex items-start gap-[10px] rounded-[12px] border border-[var(--prot-color-brand-primary)] bg-[rgba(245,67,54,0.05)] p-[14px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[rgba(245,67,54,0.1)]">
                                <span aria-hidden="true" className="mt-[2px] flex size-[16px] flex-none items-center justify-center rounded-full border border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]">
                                    <span className="size-[8px] rounded-full bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                                </span>
                                <p className={`min-w-0 break-keep ${captionClassName} ${secondaryTextClassName}`}>
                                    <strong className={`block ${bodySmallClassName} ${primaryTextClassName}`}>기존 회원 옮기기</strong>
                                    이용 기간과 잔여 횟수를 유지하고 이번 달 매출에서 제외합니다.
                                </p>
                            </div>
                            {/* 새 회원 등록(Figma 엑셀 일괄 등록)은 서버에 없어 자리만 둔다 */}
                            {header === null && (
                                <div aria-disabled="true" className={`flex items-start gap-[10px] rounded-[12px] border p-[14px] opacity-50 ${borderColorClassName}`}>
                                    <span aria-hidden="true" className={`mt-[2px] size-[16px] flex-none rounded-full border ${borderColorClassName}`}/>
                                    <p className={`min-w-0 break-keep ${captionClassName} ${secondaryTextClassName}`}>
                                        <strong className={`block ${bodySmallClassName} ${primaryTextClassName}`}>새 회원 등록</strong>
                                        오늘 결제한 것으로 등록하고 오늘 매출에 포함합니다.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    {header}

                    <section>
                        <div className="flex items-center justify-between gap-[12px]">
                            <h3 className={sectionLabelClassName}>회원 정보 파일</h3>
                            <button type="button" onClick={downloadMemberImportTemplate} className={`flex cursor-pointer items-center gap-[4px] font-semibold ${captionClassName} ${brandTextClassName}`}>
                                <DownloadIcon/>
                                엑셀 양식 다운로드
                            </button>
                        </div>
                        <div
                            onDragOver={event => { event.preventDefault(); setIsDragging(true); }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={dropFile}
                            className={`mt-[8px] flex min-h-[132px] flex-col items-center justify-center gap-[8px] rounded-[14px] border border-dashed px-[16px] py-[20px] text-center ${isDragging ? 'border-[var(--prot-color-brand-primary)] bg-[rgba(245,67,54,0.05)]' : `${borderColorClassName} bg-[rgba(15,23,42,0.03)] dark:bg-[rgba(255,255,255,0.04)]`}`}
                        >
                            {shownFile ? <FileIcon/> : <UploadIcon/>}
                            <p aria-live="polite" className={`break-keep ${captionClassName} ${secondaryTextClassName}`}>
                                {shownFile ? (
                                    <>
                                        <strong className={`block ${bodySmallClassName} ${primaryTextClassName}`}>{shownFile.fileName}</strong>
                                        파일을 불러왔어요. 미리보기에서 내용을 확인해 주세요.
                                    </>
                                ) : '엑셀 파일을 여기에 끌어 놓으세요 (.xlsx, .csv)'}
                            </p>
                            <label className={`${lineButtonClassName} focus-within:outline-2 ${scopeKey ? '' : 'pointer-events-none opacity-50'}`}>
                                {shownFile ? '파일 변경' : '파일 선택'}
                                <input type="file" accept=".xlsx,.csv" onChange={selectFile} disabled={!scopeKey || sendMutation.isPending} className="sr-only"/>
                            </label>
                        </div>
                        {fileError && <p role="alert" className={`mt-[8px] break-keep ${bodySmallClassName} ${brandTextClassName}`}>{fileError}</p>}
                    </section>

                    <section>
                        <h3 className={sectionLabelClassName}>양식 작성 안내</h3>
                        <p className={`mt-[6px] break-keep ${captionClassName} ${secondaryTextClassName}`}>
                            이름, 휴대폰 번호, 시작일(2026-01-31)은 꼭 적어 주세요. 회원권은 남은 이용일을, PT 는 트레이너 휴대폰 번호와 남은 횟수를 같이 적어 주세요.
                            결제·매출에는 잡히지 않으니 새로 결제한 회원은 &lsquo;회원 추가&rsquo;로 등록해 주세요.
                        </p>
                        {header === null && (
                            <p className={`mt-[10px] rounded-[10px] bg-[rgba(15,23,42,0.03)] px-[12px] py-[10px] break-keep dark:bg-[rgba(255,255,255,0.04)] ${captionClassName} ${secondaryTextClassName}`}>ⓘ 파일을 올리기 전에 센터의 상품과 담당 트레이너를 먼저 등록해 주세요.</p>
                        )}
                    </section>
                </div>
            )}

            {shown !== null && !isSaved && (
                <div className="flex flex-col gap-[14px] px-[24px] py-[20px]">
                    <div className="flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[4px]">
                        <p className={`flex min-w-0 items-center gap-[6px] ${captionClassName} ${secondaryTextClassName}`}>
                            <FileIcon className="size-[16px] flex-none"/>
                            <strong className={`min-w-0 truncate ${bodySmallClassName} ${primaryTextClassName}`}>{shown.file.fileName}</strong>
                            <span className="flex-none">· 기존 회원 옮기기</span>
                        </p>
                        <p className={`break-keep font-semibold ${captionClassName} ${brandTextClassName}`}>수정이 필요한 행은 등록되지 않습니다.</p>
                    </div>
                    {scopeLabel && <ScopeLabel label={scopeLabel}/>}
                    <CountCards counts={counts} total={shown.data.rows.length}/>
                    <ResultTable rows={rows} file={shown.file}/>
                    <p className={`break-keep ${captionClassName} ${secondaryTextClassName}`}>번호, 상품, 시작일이 모두 같은 행은 건너뜁니다. 오류가 난 행은 파일을 고쳐 다시 올려 주세요.</p>
                </div>
            )}

            {isSaved && (
                <div className="flex flex-col gap-[16px] px-[24px] py-[20px]">
                    <span aria-hidden="true" className={`mx-auto flex size-[40px] items-center justify-center rounded-full bg-[rgba(245,67,54,0.08)] text-[20px] ${brandTextClassName}`}>✓</span>
                    <p className={`text-center font-extrabold ${labelClassName} ${primaryTextClassName}`}>회원 {memberCount}명, {counts.new}행을 등록했습니다</p>
                    <p className={`text-center break-keep ${captionClassName} ${secondaryTextClassName}`}>남은 이용 기간과 PT 횟수를 등록했습니다. 기존 결제 내역은 옮기지 않으며 매출에 포함되지 않습니다.</p>
                    {scopeLabel && <ScopeLabel label={scopeLabel}/>}
                    <CountCards counts={counts} total={shown.data.rows.length} savedLabels/>
                    {noticeRows.length > 0 && <NoticeList rows={noticeRows} file={shown.file}/>}
                    <div className="rounded-[12px] bg-[rgba(15,23,42,0.03)] px-[14px] py-[12px] dark:bg-[rgba(255,255,255,0.04)]">
                        <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>앱 설치 안내 문자</p>
                        <p className={`mt-[4px] break-keep ${captionClassName} ${secondaryTextClassName}`}>{header === null ? '일괄 연동에서 문자를 받을 회원을 선택할 수 있습니다.' : '대표가 회원 관리의 일괄 연동에서 보낼 수 있습니다.'} 아직 문자는 발송되지 않았습니다.</p>
                    </div>
                </div>
            )}

            <div className={`flex flex-wrap items-center justify-between gap-[10px] border-t-[0.571px] px-[24px] py-[14px] ${borderColorClassName}`}>
                {isSaved && onLink && <button type="button" onClick={close} className={lineButtonClassName}>닫기</button>}
                <p className={`min-w-0 break-keep font-semibold ${captionClassName} ${shown && !isSaved ? primaryTextClassName : secondaryTextClassName}`}>
                    {shown === null && '미리보기 단계에서는 저장되지 않습니다.'}
                    {shown !== null && !isSaved && `등록 가능 ${counts.new}건 · 회원 ${memberCount}명 · 제외 ${counts.skip + counts.error}건`}
                </p>
                <div className="ml-auto flex gap-[6px]">
                    {shown === null && (
                        <>
                            <button type="button" onClick={close} className={lineButtonClassName}>취소</button>
                            <button type="button" onClick={() => sendMutation.mutate({dryRun: true})} disabled={shownFile === null || sendMutation.isPending} className={primaryButtonClassName}>
                                {sendMutation.isPending ? '확인하는 중' : '미리보기'}
                            </button>
                        </>
                    )}
                    {shown !== null && !isSaved && (
                        <>
                            <button type="button" onClick={reset} disabled={sendMutation.isPending} className={lineButtonClassName}>파일 다시 선택</button>
                            <button type="button" onClick={() => sendMutation.mutate({dryRun: false})} disabled={counts.new === 0 || sendMutation.isPending} className={primaryButtonClassName}>
                                {sendMutation.isPending ? '등록하는 중' : `가능한 ${counts.new}건만 등록`}
                            </button>
                        </>
                    )}
                    {isSaved && counts.error > 0 && <button type="button" onClick={reset} className={lineButtonClassName}>수정 파일 다시 올리기</button>}
                    {isSaved && <button type="button" onClick={() => { close(); onLink?.(); }} className={primaryButtonClassName}>{onLink ? '일괄 연동으로 이동' : '닫기'}</button>}
                </div>
            </div>

            {footer}
        </CenterModal>
    );
}

// 미리보기와 결과 위의 건수 카드 (전체, 등록 가능, 수정 필요, 중복 제외). 결과에서는 전체를 빼고 등록 완료로 쓴다
function CountCards({counts, total, savedLabels = false}) {
    const cards = savedLabels
        ? [['등록 완료', counts.new, false], ['수정 필요', counts.error, true], ['중복 제외', counts.skip, false]]
        : [['전체', total, false], ['등록 가능', counts.new, false], ['수정 필요', counts.error, true], ['중복 제외', counts.skip, false]];

    return (
        <dl className={`grid gap-[8px] ${cards.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
            {cards.map(([label, count, isWarning]) => (
                <div key={label} className={`rounded-[12px] px-[12px] py-[10px] text-center ${isWarning && count > 0 ? 'bg-[rgba(245,67,54,0.07)] dark:bg-[rgba(245,67,54,0.14)]' : 'bg-[rgba(15,23,42,0.04)] dark:bg-[rgba(255,255,255,0.05)]'}`}>
                    <dt className={`${captionClassName} ${isWarning && count > 0 ? brandTextClassName : secondaryTextClassName}`}>{label}</dt>
                    <dd className={`font-extrabold ${labelClassName} ${isWarning && count > 0 ? brandTextClassName : primaryTextClassName}`}>{count}건</dd>
                </div>
            ))}
        </dl>
    );
}

// 결과에서 건너뛰었거나 안내가 있는 줄 (Figma 2060-21235)
function NoticeList({rows, file}) {
    return (
        <div className={`rounded-[12px] border px-[14px] py-[12px] ${borderColorClassName}`}>
            <p className="flex justify-between gap-[10px]">
                <strong className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{rows.some(row => row.status === 'NEW') ? '확인할 항목' : '등록되지 않은 항목'}</strong>
                <span className={`truncate ${captionClassName} ${secondaryTextClassName}`}>{file.fileName}</span>
            </p>
            <ul className={`mt-[6px] max-h-[240px] overflow-auto ${captionClassName}`}>
                {rows.map(row => (
                    <li key={row.row} className="flex gap-[12px] py-[4px]">
                        <span className={`w-[32px] flex-none font-bold ${row.status === 'ERROR' ? brandTextClassName : secondaryTextClassName}`}>{file.lineNumbers[row.row - 1]}행</span>
                        <span className={`w-[56px] flex-none truncate font-bold ${primaryTextClassName}`}>{row.name}</span>
                        <span className={`min-w-0 break-keep ${secondaryTextClassName}`}>{row.message || statusTexts[row.status].saved}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

// 검사한 줄 표. 휴대폰 번호는 가운데를 가리고, 상품과 남은 기간은 올린 파일의 값이다 (서버 응답에는 이름과 결과만 있다)
function ResultTable({rows, file}) {
    return (
        <div className={`max-h-[320px] overflow-auto rounded-[12px] border ${borderColorClassName}`}>
            <table className={`w-full min-w-[560px] text-left ${captionClassName} ${primaryTextClassName}`}>
                <thead className={`sticky top-0 bg-[rgba(15,23,42,0.04)] ${surfaceClassName}`}>
                    <tr>
                        {['줄', '이름', '휴대폰 번호', '상품명', '시작일', '남은 기간', '검사 결과'].map(label => <th key={label} scope="col" className={`px-[10px] py-[8px] font-bold whitespace-nowrap ${tertiaryTextClassName}`}>{label}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(row => {
                        const source = file.rows[row.row - 1];
                        const status = statusTexts[row.status];
                        return (
                            <tr key={row.row} className={`border-t-[0.571px] align-top ${borderColorClassName}`}>
                                <td className="px-[10px] py-[8px]">{file.lineNumbers[row.row - 1]}</td>
                                <td className="px-[10px] py-[8px] font-bold whitespace-nowrap">{row.name}</td>
                                <td className="px-[10px] py-[8px] whitespace-nowrap">{maskContact(source.contact)}</td>
                                <td className="px-[10px] py-[8px] break-keep">{[source.membership_name, source.pt_name].filter(Boolean).join(' · ') || '-'}</td>
                                <td className="px-[10px] py-[8px] whitespace-nowrap">{source.started_on || '-'}</td>
                                <td className="px-[10px] py-[8px] whitespace-nowrap">{getRemaining(source)}</td>
                                <td className="px-[10px] py-[8px]">
                                    <span className={`inline-block rounded-full px-[8px] py-[2px] font-semibold whitespace-nowrap ${status.badgeClassName}`}>{status.preview}</span>
                                    {row.message && <span className={`mt-[4px] block break-keep ${secondaryTextClassName}`}>{row.message}</span>}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

// 서버(MemberImporter.phone)와 같게 공백, 하이픈을 지우고 엑셀이 숫자로 바꿔 맨 앞 0 이 빠진 번호(10…)는 0 을 붙인다. 같은 번호를 두 명으로 세지 않으려고 쓴다
const normalizeContact = contact => {
    const digits = String(contact ?? '').replace(/[\s-]/g, '');
    return /^1\d{8,9}$/.test(digits) ? `0${digits}` : digits;
};

// 010-****-0931
const maskContact = contact => {
    const digits = normalizeContact(contact);
    return /^0\d{9,10}$/.test(digits) ? `${digits.slice(0, 3)}-****-${digits.slice(-4)}` : contact || '-';
};

function ScopeLabel({label}) {
    return (
        <p className={`break-keep ${captionClassName} ${secondaryTextClassName}`}>
            등록할 센터 · <strong className={`${bodySmallClassName} ${primaryTextClassName}`}>{label}</strong>
        </p>
    );
}

const getRemaining = source => [source.membership_days ? `${source.membership_days}일` : '', source.pt_count ? `${source.pt_count}회` : ''].filter(Boolean).join(' / ') || '-';

const sectionLabelClassName = `font-bold ${captionClassName} ${primaryTextClassName}`;

const iconClassName = 'size-[24px] flex-none text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

function UploadIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={iconClassName}>
            <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>
        </svg>
    );
}

function DownloadIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[14px] flex-none">
            <path d="M12 4v12m0 0 4-4m-4 4-4-4M4 20h16"/>
        </svg>
    );
}

function FileIcon({className = iconClassName}) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7l-4-4Zm0 0v4h4M9 13h6M9 17h6"/>
        </svg>
    );
}
