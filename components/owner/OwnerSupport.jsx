'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerCentersQuery from "@/hooks/useOwnerCentersQuery";
import ownerSupportApi from "@/lib/api/owner/ownerSupportApi";
import {showAlert} from "@/lib/util/dialog";
import {PROT_EMAIL, PROT_PHONE} from "@/lib/util/constants";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    modalFieldLabelClassName,
    modalInputClassName,
    modalSaveButtonClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

// 대표 고객센터: 본사에 문의를 보내고 답변을 본다 (Figma 대표 계정 / 대표 고객센터 2186-49690). 본사가 관리자 웹에서 끈 채널은 보이지 않는다
const TYPES = [['SUBSCRIPTION', '구독 및 결제'], ['ACCOUNT', '계정 및 로그인'], ['MANAGEMENT', '회원·트레이너 관리'], ['ETC', '기타']];
const columnsClassName = 'grid w-full grid-cols-[minmax(0,1fr)_110px_80px] items-center gap-[10px] px-[16px] text-left';
const inputClassName = `mt-[8px] w-full px-[14px] ${modalInputClassName}`;

const day = (dateTime) => dateTime?.slice(0, 10).replaceAll('-', '.');

export default function OwnerSupport() {
    const ids = {center: useId(), type: useId(), title: useId(), content: useId()};
    const queryClient = useQueryClient();
    const {data: center} = useOwnerCenterQuery();
    const {data: centers = []} = useOwnerCentersQuery();
    const [chosenCenterId, setChosenCenterId] = useState(null);
    const centerId = chosenCenterId ?? center?.id;
    const [form, setForm] = useState({type: TYPES[0][0], title: '', content: ''});
    const [openId, setOpenId] = useState(null);

    const channels = useQuery({queryKey: ['owner', 'support-channels'], queryFn: () => ownerSupportApi.channels().then(response => response.data.data), retry: false});
    const canInquire = channels.data?.inquiry_enabled === 1;
    const listKey = ['owner', 'support-inquiries', centerId];
    const inquiries = useQuery({
        queryKey: listKey,
        queryFn: () => ownerSupportApi.index({center_id: centerId}).then(response => response.data.data),
        enabled: centerId !== undefined,
        retry: false,
        // 지점을 바꾸면 이전 지점의 문의를 보여 주지 않는다
        placeholderData: undefined,
    });
    const sendMutation = useMutation({
        mutationFn: (inquiry) => ownerSupportApi.store(inquiry),
        onSuccess: (response, inquiry) => {
            setForm(previous => ({...previous, title: '', content: ''}));
            queryClient.invalidateQueries({queryKey: ['owner', 'support-inquiries', inquiry.center_id]});
            showAlert({title: '문의를 보냈어요', description: '답변은 이 화면의 문의 내역에서 확인할 수 있어요.'});
        },
    });
    const opened = inquiries.data?.find(item => item.id === openId) ?? inquiries.data?.[0];
    const set = (name) => (event) => setForm(previous => ({...previous, [name]: event.target.value}));

    return (
        <div className="mt-[20px]">
            <p className={settingsCardDescriptionClassName}>센터 운영 중 궁금한 점을 프로티 본사에 문의하세요.</p>
            {(channels.data?.phone_enabled === 1 || channels.data?.email_enabled === 1) && (
                <p className={`mt-[6px] font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>
                    {[channels.data.phone_enabled === 1 && `전화 상담 ${PROT_PHONE}`, channels.data.email_enabled === 1 && `이메일 상담 ${PROT_EMAIL}`].filter(Boolean).join(' · ')}
                </p>
            )}
            {(channels.isError || channels.data?.inquiry_enabled === 0) && (
                <p className={`mt-[12px] ${settingsCardDescriptionClassName}`}>지금은 여기에서 문의를 등록할 수 없어요.{channels.isError && ` ${PROT_EMAIL} 또는 ${PROT_PHONE} 로 문의해 주세요.`}</p>
            )}
            <div className="mt-[20px] grid grid-cols-2 items-start gap-[20px]">
                {canInquire && (
                    <section className={`p-[24px] ${settingsCardClassName}`}>
                        <h2 className={settingsCardTitleClassName}>문의 등록</h2>
                        <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>회원 문의와 구분해 본사에 전달해요.</p>
                        <form className="mt-[20px] flex flex-col gap-[16px]" onSubmit={event => {
                            event.preventDefault();
                            if (!sendMutation.isPending) sendMutation.mutate({center_id: centerId, ...form});
                        }}>
                            <fieldset disabled={sendMutation.isPending} className="flex flex-col gap-[16px]">
                                <div>
                                    <label htmlFor={ids.center} className={modalFieldLabelClassName}>문의할 지점</label>
                                    <select id={ids.center} value={centerId ?? ''} onChange={event => { setChosenCenterId(Number(event.target.value)); setOpenId(null); }} className={inputClassName}>
                                        {centers.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor={ids.type} className={modalFieldLabelClassName}>문의 유형</label>
                                    <select id={ids.type} value={form.type} onChange={set('type')} className={inputClassName}>
                                        {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor={ids.title} className={modalFieldLabelClassName}>제목</label>
                                    <input id={ids.title} required maxLength={100} value={form.title} onChange={set('title')} className={inputClassName}/>
                                </div>
                                <div>
                                    <label htmlFor={ids.content} className={modalFieldLabelClassName}>내용</label>
                                    <textarea id={ids.content} required maxLength={2000} rows={6} value={form.content} onChange={set('content')} className={`${inputClassName} h-auto py-[10px]`}/>
                                </div>
                            </fieldset>
                            <button type="submit" disabled={sendMutation.isPending || centerId === undefined} className={`${modalSaveButtonClassName} w-full`}>문의 보내기</button>
                        </form>
                    </section>
                )}

                {(canInquire || inquiries.data?.length > 0 || (channels.isSuccess && inquiries.isError)) && (
                    <section className={`p-[24px] ${settingsCardClassName}`}>
                        <h2 className={settingsCardTitleClassName}>문의 내역</h2>
                        <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>이 지점에서 본사로 보낸 문의입니다.</p>
                        <div className={`mt-[16px] ${columnsClassName} h-[44px] rounded-[10px] bg-[rgba(15,23,42,0.03)] dark:bg-[rgba(255,255,255,0.04)]`}>
                            {['제목', '접수일', '상태'].map(label => <span key={label} className={tableHeaderLabelClassName}>{label}</span>)}
                        </div>
                        {inquiries.isError && (
                            <p role="alert" className={`py-[16px] text-center ${settingsCardDescriptionClassName}`}>문의 내역을 불러오지 못했어요. <button type="button" onClick={() => inquiries.refetch()} className={`cursor-pointer font-bold ${brandTextClassName}`}>다시 불러오기</button></p>
                        )}
                        {inquiries.data?.length === 0 && <p className={`py-[16px] text-center ${settingsCardDescriptionClassName}`}>보낸 문의가 없어요.</p>}
                        {inquiries.data?.map(item => (
                            <button key={item.id} type="button" aria-current={item.id === opened?.id} onClick={() => setOpenId(item.id)} className={`${columnsClassName} min-h-[52px] cursor-pointer border-b ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`}>
                                <span className="truncate font-bold">{item.title}</span>
                                <span className={secondaryTextClassName}>{day(item.created_at)}</span>
                                <span className={item.answered_at ? 'font-semibold' : `font-semibold ${brandTextClassName}`}>{item.answered_at ? '답변 완료' : '접수'}</span>
                            </button>
                        ))}
                        {opened && (
                            <div className={`mt-[16px] ${bodySmallClassName}`}>
                                <p className={`font-semibold ${secondaryTextClassName}`}>{opened.type_label}</p>
                                <p className={`mt-[6px] break-words whitespace-pre-wrap ${primaryTextClassName}`}>{opened.content}</p>
                                {opened.answer && (
                                    <div className="mt-[14px] rounded-[14px] bg-[rgba(15,23,42,0.03)] px-[18px] py-[14px] dark:bg-[rgba(255,255,255,0.04)]">
                                        <p className={`font-bold ${primaryTextClassName}`}>프로티 고객센터 <span className={`ml-[6px] font-medium ${secondaryTextClassName}`}>{day(opened.answered_at)}</span></p>
                                        <p className={`mt-[6px] break-words whitespace-pre-wrap ${primaryTextClassName}`}>{opened.answer}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}
