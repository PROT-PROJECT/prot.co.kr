'use client';

import {useId, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import InfoTip from "@/components/app/InfoTip";
import SwitchTrack from "@/components/app/SwitchTrack";
import NoticePreviewPanel from "@/components/owner/NoticePreviewPanel";
import ControlledInputEditor from "@/components/ControlledInputEditor";
import useGoBack from "@/hooks/useGoBack";
import useImageAttachments, {toImageParams} from "@/hooks/useImageAttachments";
import ownerNoticesApi from "@/lib/api/owner/ownerNoticesApi";
import {FormatNoticeStatus, NoticeStatus} from "@/enums/statuses";
import {FormatNoticeAudience, FormatNoticeType, NoticeAudience, NoticeType} from "@/enums/types";
import {IMAGE_UPLOAD_ACCEPT, NOTICE_DELETE_CONFIRM} from "@/lib/util/constants";
import {formatDate, formatDateTime, hasEditorContent, isRejectedWith} from "@/lib/util/utils";
import {showConfirm, showAlert} from "@/lib/util/dialog";
import {bodySmallClassName, captionClassName, errorTextClassName, labelClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {showToast} from "@/lib/util/toast";

// 공지·이벤트 게시글 작성(1:14114, 다크 31:36892)과 수정(1:14263, 다크 31:37041) 화면. 두 시안은 제목, 아래 버튼 문구만 다르다
//   수정 시안만 임시저장 버튼 글자가 Bold 이고 노출 대상 글자가 Bold 이거나 14px 라서 작성 시안(12px SemiBold)으로 맞췄다
// 좌표는 머리줄(64px) 아래 본문 기준이다
// 입력 초기값
//   작성: Figma 작성 시안이 제목, 본문을 비워 둔 처음 모습이라 그려진 고른 값(분류 공지사항, 게시중, 상단 배너 꺼짐, 푸시 알림 켜짐, 전체 회원)을 처음 값으로 둔다. 첨부 이미지는 비워 둔다
//   수정: GET /api/owner/notices/{id} 로 받은 글 값으로 시작한다 (13 화면별 API 119). 받는 동안은 폼 자리에 스켈레톤을 두고, 받지 못하면 폼을 그리지 않는다
//     게시 상태가 종료인 글은 선택지에 종료가 없어 게시중을 고른 모습으로 시작한다 (기간 종료일을 고치지 않으면 저장해도 그대로 종료다)
// 저장 (13 화면별 API 117, 119)
//   게시하기(작성) POST /api/owner/notices, 저장하기(수정) PATCH /api/owner/notices/{id} 는 고른 게시 상태로, 임시저장은 같은 API 에 status DRAFT 로 보낸다
//   보내는 값: type, title, description, status, published_at(예약일 때), started_on, ended_on, is_banner, is_push, audiences, imgs(남긴 이미지 {id} 와 새 파일)
//   본문은 공용 에디터(InputEditor)의 HTML 을 그대로 주고받는다. 서버와 두 앱 게시글도 에디터 HTML 로 다룬다
//     에디터는 빈 본문도 '<p><br></p>' 같은 HTML 이라 글자, 이미지, 영상이 없으면(hasEditorContent) 빈 본문으로 보고 null 을 보낸다
//   제목을 비우거나 기간 종료일이 시작일보다 앞이면 두 버튼을, 본문이나 노출 대상을 비우거나 예약 시각이 없으면 게시하기(저장하기)를 누를 수 없다 (서버 규칙. 임시저장은 본문을 비워도 된다)
//   상단 배너가 이미 3개이거나 예약 시각이 지난 시각이면 서버 문구가 알림으로 뜨고 화면에 머문다
//   저장하면 공지 목록, 숫자 카드를 다시 받고 목록으로 간다 (뒤로가기로 이 폼에 돌아오지 않게 바꿔 간다). 저장하는 동안은 저장 버튼 셋을 막는다
//   지우면 지운 글을 다시 받지 않게(없는 글이라 거절된다) 목록과 숫자 카드만 다시 받는다
// 이동, 띄우기
//   뒤로가기 → 이전 화면 (기록이 없으면 공지·이벤트 목록). Figma 연결은 없다
//   삭제하기: 작성 화면은 지울 글이 없어 작성을 그만두고 뒤로 간다. 수정 화면은 확인 화면이 Figma 에 없지만 공용 확인 모달로 한 번 묻고 지운(DELETE) 뒤 목록으로 간다 (사용자 지시 12-01)
//   미리보기 → 미리보기 패널(1:15118, NoticePreviewPanel). 지금 폼 값을 그린다
//   이미지 추가는 파일을 골라(여러 장) 5장까지 더하고, 첨부 이미지의 ✕ 는 그 이미지를 뺀다. 본문 서식 줄은 공용 InputEditor 의 서식 줄이다
//     Figma 서식 줄(B, I, U, H1, H2, URL) 대신 InputEditor 를 그대로 쓴다 (사용자 지시 12-10). 본문 안에도 이미지를 넣을 수 있고, 아래 이미지 칸 첨부와 따로다
// 분류 칩, 게시 상태, 노출 대상은 Figma 에 고른 모습과 고르지 않은 모습이 있어 눌러 고를 수 있게 한다. 상단 배너, 푸시 알림 발송은 스위치다
//   게시 상태 예약을 고르면 발행 날짜, 시각 칸을 따로 연다 (Figma 13 예약 발행). 작성 화면의 버튼 글자는 예약하기가 된다
//   기간(started_on, ended_on) 입력칸은 Figma 에 없어 분류 칩 아래에 브라우저 기본 날짜 입력칸 두 개(시작일, 종료일)를 둔다 (예약 발행 시각과 같은 방식, 사용자 지시 12-01)
//     관리자 공지 폼처럼 분류와 상관없이 넣고, 비우면 기간 없이 저장한다. 종료일이 지나면 종료로 바뀐다 (Notice::getStatus). 이 설명은 (i) 툴팁(InfoTip)에 둔다
//     종료일이 시작일보다 앞이면 칸 아래 안내를 띄우고 저장 버튼을 막는다 (서버 after_or_equal 거절 문구는 영문 칸 이름이 나온다)
//   분류 칩은 Figma 에서 공지사항(44px)과 이벤트(46.87px) 높이가 달라 첫 칩 값으로 맞췄다
// 스위치는 공용 SwitchTrack(small, 42.027x24.018) 을 쓴다. Figma 스위치(41.99x23.988, 손잡이 그림자 0 1.433 4.299)와 0.04px, 그림자 값이 조금 다르다

const createTexts = {heading: '게시글 작성', submitLabel: '게시하기'};
const editTexts = {heading: '게시글 수정', submitLabel: '저장하기'};

const categoryChips = [NoticeType.NOTICE, NoticeType.EVENT];

// 이벤트를 고르면 푸시 알림 발송 아래에 쓰는 안내. 이벤트는 광고성 정보라 공지와 받는 사람, 보내는 시각이 다르다 (사용자 지시 12-14, 백엔드 NotificationType::isMarketing, Notice::pushIfPublished, SendNotification::getMarketingPushContent)
const eventPushDescription = '제목 앞에 (광고)를 붙여 마케팅 수신에 동의한 분에게만 발송 (밤 9시부터 아침 8시 사이에 발행하면 아침 8시에 발송)';

// 게시 상태 선택지 (서버가 받는 세 값). 이름은 게시 상태 공용 이름이다
const publishOptions = [
    {key: NoticeStatus.PUBLISHED, description: '즉시 회원 앱에 노출'},
    {key: NoticeStatus.SCHEDULED, description: '지정한 시각에 자동 발행'},
    {key: NoticeStatus.DRAFT, description: '나만 보기 (비공개)'},
];

const audienceOptions = [NoticeAudience.ALL, NoticeAudience.PT, NoticeAudience.MEMBERSHIP, NoticeAudience.TRAINER];

// 제목 글자 수, 첨부 이미지 수 (서버 Notice::TITLE_MAX_LENGTH, MAX_IMG_COUNT)
const titleMaxLength = 20;
const imageMaxCount = 5;

const createValues = {
    type: NoticeType.NOTICE,
    title: '',
    description: '',
    status: NoticeStatus.PUBLISHED,
    publishDate: '',
    publishTime: '',
    startedOn: '',
    endedOn: '',
    isBanner: false,
    isPush: true,
    audiences: [NoticeAudience.ALL],
};

// 수정은 받은 글 값으로 시작한다. 발행 시각은 날짜 입력칸 값('YYYY-MM-DD')과 시각 입력칸 값('HH:mm')으로 나눈다
const getEditValues = (notice) => ({
    type: notice.type,
    title: notice.title,
    description: notice.description ?? '',
    status: notice.status === NoticeStatus.ENDED ? NoticeStatus.PUBLISHED : notice.status,
    // 예약 글만 발행 시각으로 시작한다 (이미 게시한 글을 예약으로 바꾸면 지난 게시 시각이 남지 않게 비운다)
    publishDate: notice.status === NoticeStatus.SCHEDULED ? formatDateTime(notice.published_at).slice(0, 10) : '',
    publishTime: notice.status === NoticeStatus.SCHEDULED ? formatDateTime(notice.published_at).slice(11, 16) : '',
    startedOn: notice.started_on ?? '',
    endedOn: notice.ended_on ?? '',
    isBanner: notice.is_banner === 1,
    isPush: notice.is_push === 1,
    audiences: notice.audiences,
});

// 날짜 입력칸 값. 비웠으면 null 이다
const toDateParam = (dateText) => (dateText === '' ? null : dateText);

// 저장 요청 값. 예약이 아니면 발행 시각을 보내지 않는다. 기간은 입력칸 값이고 비우면 null 이다
const toNoticeParams = (values, images, status) => ({
    type: values.type,
    title: values.title.trim(),
    description: hasEditorContent(values.description) ? values.description : null,
    status,
    published_at: status === NoticeStatus.SCHEDULED ? `${values.publishDate} ${values.publishTime}:00` : null,
    started_on: toDateParam(values.startedOn),
    ended_on: toDateParam(values.endedOn),
    is_banner: values.isBanner ? 1 : 0,
    is_push: values.isPush ? 1 : 0,
    audiences: values.audiences,
    imgs: toImageParams(images),
});

const placeholderClassName = 'placeholder:text-[color:var(--prot-color-supporting-757575)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]';

// 브라우저 기본 날짜, 시각 입력칸 (예약 발행, 기간)
const dateInputClassName = `h-[38px] w-full rounded-[14.33px] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[12px] font-normal outline-none ${bodySmallClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:[color-scheme:dark]`;

// 입력 묶음 이름 (분류, 기간, 제목, 본문, 이미지)
const fieldLabelClassName = `block font-bold ${bodySmallClassName} ${secondaryTextClassName}`;

// 머리 줄 흰 버튼 (PROT / Controls Kind=Secondary, Preview compact). 바뀌지 않는 문구라 Figma 폭에 가운데 정렬로 둔다. 다크 시안 테두리는 surface/selected 다
// Figma 수정본은 머리 줄 네 버튼 글자가 모두 Label small SemiBold(12px)다 (12-10 대조). 높이는 삭제하기 42px, 임시저장 40.87px 로 다르게 그려 많은 쪽(미리보기, 게시하기) 37.988px 로 맞춘다
const headerButtonClassName = `flex h-[37.988px] flex-none cursor-pointer items-center justify-center rounded-[14.33px] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

// 오른쪽 카드 (PROT / Card Kind=Schedule 120, Membership 121)
const sideCardClassName = 'rounded-[var(--prot-shared-cornerradius-25-793720245361328,25.794px)] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1.433px_1.433px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 글 입력 카드. 다크 시안은 그림자가 없다
const writeCardClassName = 'min-w-0 flex-1 overflow-clip rounded-[var(--prot-shared-cornerradius-25-793720245361328,25.794px)] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[14.15px] pr-[21.56px] pb-[54.58px] pl-[20.9px] shadow-[0px_1.433px_2.866px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-none';

// 고른 칸과 고르지 않은 칸 (게시 상태, 노출 대상)
const selectedOptionClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-supporting-fff4f2)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-background-secondary)]';
const unselectedOptionClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

// 게시 상태 선택지는 테두리 칸 위 7.71px 에서 글자가 시작하고, 동그라미는 칸 가운데에 있다
const publishOptionClassName = 'flex h-[53.837px] w-full cursor-pointer items-start rounded-[var(--prot-shared-cornerradius-15-762828826904297,15.763px)] border-[1.433px] pt-[7.71px] pl-[11.71px] text-left';

const audienceOptionClassName = 'flex h-[38px] w-full cursor-pointer items-center gap-[10px] rounded-[14.33px] border-[1.433px] px-[12px] text-left';

// 머리 줄 삭제하기 (작성 화면은 뒤로가기, 수정 화면은 지우기)
const deleteButtonClassName = `w-[77px] text-[color:var(--prot-color-text-muted-contrast)] dark:text-[color:var(--prot-dark-text-primary)] ${headerButtonClassName}`;

// 첨부 이미지 칸 (사진 자리)
const imageBoxClassName = 'size-[95.981px] flex-none rounded-[var(--prot-shared-cornerradius-17-19581413269043,17.196px)]';

// noticeId: 수정할 게시글 id (주소의 id. 없으면 작성 화면)
const BANNER_LIMIT_MESSAGE = '상단 배너는 최대 3개까지 노출할 수 있습니다.';

export default function NoticeForm({noticeId}) {
    const isEdit = noticeId !== undefined;
    const {data: notice, isFetchedAfterMount, isPlaceholderData, isError} = useQuery({
        queryKey: ['owner', 'notices', 'detail', noticeId],
        queryFn: () => ownerNoticesApi.show(noticeId).then(response => response.data.data),
        enabled: isEdit,
    });

    if (!isEdit) return <NoticeFields notice={null}/>;
    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다. 고칠 글이 없어 폼을 그리지 않는다
    if (isError) return null;
    // 받아 둔 지난 값으로 폼을 채우지 않게 이 화면에서 새로 받은 뒤에 그린다
    if (!isFetchedAfterMount || isPlaceholderData) return <NoticeFormSkeleton/>;

    // 다른 글의 값으로 폼을 채우지 않게 글마다 새로 그린다
    return <NoticeFields key={notice.id} notice={notice}/>;
}

// notice: 수정할 게시글 (작성이면 null). 폼 값은 이 값으로 한 번 시작한다
function NoticeFields({notice}) {
    const isEdit = notice !== null;
    const texts = isEdit ? editTexts : createTexts;
    const router = useRouter();
    const queryClient = useQueryClient();
    const goBack = useGoBack('/owner/notices');
    const titleInputId = useId();
    const bodyLabelId = useId();
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const imageInputRef = useRef(null);
    const {register, control, setValue, getValues} = useForm({defaultValues: isEdit ? getEditValues(notice) : createValues});
    const [initialValuesText] = useState(() => JSON.stringify(getValues()));
    const values = useWatch({control});
    // 첨부 이미지 {key, id(남긴 이미지), url, file(새 이미지)}. 여러 장을 고르면 남은 자리(최대 5장)만큼 순서대로 더한다
    const {images, addFiles: handleImageChange, removeImage} = useImageAttachments({
        initialImages: isEdit ? notice.imgs : [],
        maxCount: imageMaxCount,
        exceedMessage: `이미지는 ${imageMaxCount}장까지 올릴 수 있어요`,
    });

    // 저장하면 공지 목록, 숫자 카드, 이 글을 다시 받고 목록으로 바꿔 간다
    const saveMutation = useMutation({
        mutationFn: (status) => {
            const params = toNoticeParams(getValues(), images, status);
            const config = {skipAlertMessages: [BANNER_LIMIT_MESSAGE]};
            return isEdit ? ownerNoticesApi.update(notice.id, params, config) : ownerNoticesApi.store(params, config);
        },
        onSuccess: async (response, status) => {
            if (status === NoticeStatus.DRAFT) showToast('게시글을 임시저장했습니다.');
            else if (status === NoticeStatus.SCHEDULED) showToast('예약 발행을 설정했습니다.');
            else if (isEdit) showToast('변경 사항을 저장했습니다.');
            await queryClient.invalidateQueries({queryKey: ['owner', 'notices']});
            router.replace('/owner/notices');
        },
        onError: async (error) => {
            if (!isRejectedWith(error, BANNER_LIMIT_MESSAGE)) return;
            const isShow = await showConfirm({title: '상단 배너가 3개입니다', description: '현재 노출 중인 배너를 한 개 해제하면 새 글을 배너로 등록할 수 있습니다.', confirmLabel: '배너 확인'});
            if (isShow) window.open('/owner/notices', '_blank');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => ownerNoticesApi.destroy(notice.id),
        onSuccess: async () => {
            showToast('게시글을 삭제했습니다.');
            await Promise.all([
                queryClient.invalidateQueries({queryKey: ['owner', 'notices', 'list']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'notices', 'summary']}),
            ]);
            router.replace('/owner/notices');
        },
    });

    // 지우기 전에 공용 확인 모달로 한 번 묻는다. 확인 화면은 Figma 에 없다 (사용자 지시 12-01)
    const confirmDelete = async () => {
        const isConfirmed = await showConfirm(NOTICE_DELETE_CONFIRM);

        if (isConfirmed) deleteMutation.mutate();
    };

    // 예약 글을 임시저장으로 바꾸면 예약이 취소되어 한 번 묻는다 (Figma 15 공지 / 예약 취소)
    const save = async (status) => {
        if (isEdit && notice.status === NoticeStatus.SCHEDULED && status === NoticeStatus.DRAFT) {
            const isConfirmed = await showConfirm({title: '예약 발행을 취소할까요?', description: '게시글은 임시저장 상태로 변경되고 예약 알림은 발송되지 않습니다.', confirmLabel: '예약 취소', cancelLabel: '예약 유지'});
            if (!isConfirmed) return;
        }
        saveMutation.mutate(status);
    };

    // 게시중, 종료 글의 [임시저장]은 지금 상태로 저장해 앱에서 내려가지 않게 한다
    const saveDraft = () => save(isEdit && (notice.status === NoticeStatus.PUBLISHED || notice.status === NoticeStatus.ENDED) ? NoticeStatus.PUBLISHED : NoticeStatus.DRAFT);

    // 빠진 칸과 지난 예약 시각은 창으로 알리고, 예약 발행은 한 번 묻는다 (Figma 15 공지 / 필수 항목, 예약 시각 오류, 예약 확인)
    const confirmPublish = async () => {
        if (values.title.trim() === '' || !hasEditorContent(values.description)) {
            showAlert({title: '제목과 본문을 입력해 주세요', description: '게시할 내용을 작성하면 회원 앱에서 미리 볼 수 있습니다.', buttonLabel: '작성 계속하기'});
            return;
        }
        if (values.status === NoticeStatus.SCHEDULED) {
            const scheduledText = `${formatDate(values.publishDate, '.')} ${values.publishTime}`;
            if (new Date(`${values.publishDate}T${values.publishTime}`) <= new Date()) {
                showAlert({title: '예약 시각을 확인해 주세요', description: '현재 시각보다 이후로 예약해 주세요.', detail: `선택한 일시 · ${scheduledText}`, buttonLabel: '시각 수정'});
                return;
            }
            const isConfirmed = await showConfirm({
                title: '공지 발행을 예약할까요?',
                description: `정해진 시각에 게시${values.isPush ? '하고 푸시 알림을 보냅니다' : '됩니다'}.`,
                detail: `${values.title.trim()}\n${scheduledText}`,
                confirmLabel: '예약하기',
                cancelLabel: '취소',
            });
            if (!isConfirmed) return;
        }
        save(values.status);
    };

    // 쓰던 글을 두고 나가면 저장할지 묻는다 (Figma 15 공지 / 초안 저장)
    const leave = async () => {
        const isChanged = JSON.stringify(getValues()) !== initialValuesText || images.some(image => image.file !== null);
        if (!isChanged || !canSaveDraft) {
            goBack();
            return;
        }
        const isSave = await showConfirm({title: '작성 중인 게시글이 있습니다', description: '화면을 나가기 전에 지금까지 쓴 내용을 저장할까요?', confirmLabel: '임시저장', cancelLabel: '저장 안 함'});
        if (isSave === true) saveDraft();
        else if (isSave === false) goBack();
    };

    const isSaving = saveMutation.isPending || deleteMutation.isPending;
    const isTitleEmpty = values.title.trim() === '';
    // 기간 종료일이 시작일보다 앞이면 저장 버튼을 막고 칸 아래에 안내한다 (날짜 입력칸 값은 'YYYY-MM-DD' 라 글자 순서가 날짜 순서다)
    const isPeriodReversed = values.startedOn !== '' && values.endedOn !== '' && values.endedOn < values.startedOn;
    const canSaveDraft = !isTitleEmpty && values.audiences.length > 0 && !isPeriodReversed;
    // 종료일이 지난 뒤에 발행하면 두 서버 모두 끝난 글로 봐 앱에 나오지 않는다
    const isPublishAfterEnd = values.status === NoticeStatus.SCHEDULED && values.endedOn !== '' && values.publishDate > values.endedOn;
    const canPublish = canSaveDraft && !isPublishAfterEnd && hasEditorContent(values.description) && (values.status !== NoticeStatus.SCHEDULED || (values.publishDate !== '' && values.publishTime !== ''));

    // 연달아 눌러도 앞서 바꾼 값 위에서 바꾸도록 지금 폼 값을 읽는다
    const toggleAudience = audience => {
        const audiences = getValues('audiences');
        setValue('audiences', audiences.includes(audience) ? audiences.filter(key => key !== audience) : [...audiences, audience]);
    };

    // 미리보기 게시일. 예약은 고른 발행 시각, 이미 게시한 글(게시중, 종료)을 게시중으로 두면 그 게시일(서버가 바꾸지 않는다), 아니면 오늘이다
    const getPreviewDate = () => {
        if (values.status === NoticeStatus.SCHEDULED && values.publishDate !== '') return formatDate(values.publishDate, '.');
        const isAlreadyPublished = isEdit && (notice.status === NoticeStatus.PUBLISHED || notice.status === NoticeStatus.ENDED);
        if (values.status === NoticeStatus.PUBLISHED && isAlreadyPublished) return formatDate(notice.published_at, '.');
        return formatDate(new Date(), '.');
    };

    return (
        <div className="px-[28px] pt-[27.57px] pb-[57.9px]">
            {/* 머리 줄. 오른쪽 버튼 묶음은 Figma 대로 다른 내용보다 2.76px 더 오른쪽에서 끝난다 */}
            <div className="flex h-[37.988px] items-start justify-between gap-[12px]">
                <div className="flex min-w-0 items-start">
                    {/* 뒤로가기 (PROT / Icon Button Kind=Icon Button 62). 오른쪽 화살표를 뒤집어 그린다 */}
                    <button
                        type="button"
                        aria-label="뒤로가기"
                        onClick={leave}
                        className="flex size-[37.988px] flex-none cursor-pointer items-center justify-center rounded-[14.33px] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]"
                    >
                        <ThemeImg className="size-[14px] rotate-180" src="/images/owner-notices/icon_back.svg" darkSrc="/images/owner-notices/icon_back_dark.svg" width={14} height={14} alt=""/>
                    </button>
                    <h1 className={`mt-[3.45px] ml-[14px] truncate font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{texts.heading}</h1>
                </div>
                {/* Figma 삭제하기만 높이 42px 이라 다른 버튼과 같은 37.988px 로 맞췄다 */}
                <div className="-mr-[2.76px] mt-[2.006px] flex flex-none items-center gap-[6px]">
                    {isEdit ? (
                        <button type="button" aria-haspopup="dialog" onClick={confirmDelete} disabled={isSaving} className={deleteButtonClassName}>
                            삭제하기
                        </button>
                    ) : (
                        // 작성 화면은 지울 글이 없어 작성을 그만두고 뒤로 간다
                        <button type="button" onClick={leave} disabled={isSaving} className={deleteButtonClassName}>
                            삭제하기
                        </button>
                    )}
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={isPreviewOpen}
                        onClick={() => setIsPreviewOpen(true)}
                        className={`w-[96.067px] gap-[10.992px] ${primaryTextClassName} ${headerButtonClassName}`}
                    >
                        <ThemeImg className="size-[15.003px] flex-none" src="/images/owner-notices/icon_preview.svg" darkSrc="/images/owner-notices/icon_preview_dark.svg" width={15} height={15} alt=""/>
                        미리보기
                    </button>
                    <button type="button" onClick={saveDraft} disabled={!canSaveDraft || isSaving} className={`w-[63.866px] ${primaryTextClassName} ${headerButtonClassName}`}>
                        임시저장
                    </button>
                    {/* 게시하기(작성), 저장하기(수정) (PROT / Controls Kind=Confirm). 다크 시안은 그림자가 없고 체크 아이콘이 회색이다 */}
                    <button
                        type="button"
                        onClick={confirmPublish}
                        disabled={isSaving || (!canPublish && !isTitleEmpty && hasEditorContent(values.description))}
                        className={`flex h-[37.988px] w-[99.922px] flex-none cursor-pointer items-center justify-center gap-[10.992px] rounded-[14.33px] bg-[var(--prot-color-brand-primary)] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_5.732px_8.598px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`}
                    >
                        <ThemeImg className="size-[15.992px] flex-none" src="/images/owner-notices/icon_publish.svg" darkSrc="/images/owner-notices/icon_publish_dark.svg" width={16} height={16} alt=""/>
                        {!isEdit && values.status === NoticeStatus.SCHEDULED ? '예약하기' : texts.submitLabel}
                    </button>
                </div>
            </div>

            <div className="mt-[21.54px] flex items-start gap-[15.56px]">
                <div className={writeCardClassName}>
                    <p id={`${titleInputId}-category`} className={fieldLabelClassName}>카테고리</p>
                    <div className="mt-[6.71px] -ml-[0.33px] w-fit">
                        <div role="radiogroup" aria-labelledby={`${titleInputId}-category`} className="flex items-center gap-[var(--prot-shared-itemspacing-8,8px)]">
                            {categoryChips.map(type => {
                                const isSelected = type === values.type;
                                return (
                                    <button
                                        key={type}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() => setValue('type', type)}
                                        className={`flex h-[44px] flex-none cursor-pointer items-center justify-center rounded-[14.33px] border-[1.433px] px-[19.567px] font-bold whitespace-nowrap ${labelClassName} ${isSelected
                                            ? 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary-alpha-8)] text-[color:var(--prot-color-text-accent-contrast)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]'
                                            : `${unselectedOptionClassName} ${secondaryTextClassName}`}`}
                                    >
                                        {FormatNoticeType[type]}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-[11.55px]">
                        <div className="flex items-center gap-[4px]">
                            <p id={`${titleInputId}-period`} className={fieldLabelClassName}>기간</p>
                            <InfoTip label="기간 안내">종료일이 지나면 종료로 바뀌어요. 비워두면 기간 없이 게시돼요.</InfoTip>
                        </div>
                        <div role="group" aria-labelledby={`${titleInputId}-period`} className="mt-[5.29px] flex items-center gap-[8px]">
                            <input type="date" aria-label="시작일" {...register('startedOn')} className={dateInputClassName}/>
                            <span aria-hidden="true" className={`flex-none ${bodySmallClassName} ${secondaryTextClassName}`}>-</span>
                            <input type="date" aria-label="종료일" min={values.startedOn === '' ? undefined : values.startedOn} {...register('endedOn')} className={dateInputClassName}/>
                        </div>
                        {isPeriodReversed && <p className={`mt-[4px] font-normal ${bodySmallClassName} ${errorTextClassName}`}>종료일을 시작일과 같은 날이나 그 뒤로 넣어주세요.</p>}
                    </div>

                    <label htmlFor={titleInputId} className={`mt-[11.55px] ${fieldLabelClassName}`}>제목</label>
                    {/* 제목 입력칸 (PROT / Input Kind=Input 8). 글자 수는 오른쪽 아래에 있다 */}
                    <div className="mt-[5.29px] flex h-[47.991px] items-start overflow-clip rounded-[var(--prot-shared-cornerradius-17-19581413269043,17.196px)] border-[1.433px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <input
                            id={titleInputId}
                            type="text"
                            maxLength={titleMaxLength}
                            placeholder="제목을 입력하세요"
                            {...register('title')}
                            className={`mt-[11.85px] ml-[15.13px] h-[20px] min-w-0 flex-1 bg-transparent font-bold outline-none ${bodySmallClassName} ${primaryTextClassName} ${placeholderClassName}`}
                        />
                        <span className={`mt-[21.44px] mr-[16.57px] ml-[8px] flex-none font-normal whitespace-nowrap ${bodySmallClassName} text-[color:var(--prot-color-supporting-757575)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            {values.title.length}/{titleMaxLength}
                        </span>
                    </div>

                    <p id={bodyLabelId} className={`mt-[16.99px] ${fieldLabelClassName}`}>본문</p>
                    {/* 본문 에디터 (공용 InputEditor). 높이는 Figma 서식 줄(42.56px)과 글 칸(299.924px)을 더한 값이다. 글자 색은 둘러싼 글을 따른다 */}
                    <div className={`mt-[5.28px] ${primaryTextClassName}`}>
                        <ControlledInputEditor control={control} name="description" height={342.484} labelledBy={bodyLabelId} placeholder="내용을 입력하세요..."/>
                    </div>

                    <p className={`mt-[17.13px] ${fieldLabelClassName}`}>이미지({images.length}/{imageMaxCount})</p>
                    <div className="mt-[6px] flex flex-wrap items-start gap-[11.99px]">
                        {/* 이미지 추가. 서버가 받는 사진 형식(jpg, jpeg, png, gif, webp)만 고를 수 있게 한다. 5장이면 더 고를 수 없다 */}
                        <input ref={imageInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} multiple onChange={handleImageChange} className="hidden"/>
                        <button
                            type="button"
                            onClick={() => imageInputRef.current.click()}
                            disabled={images.length >= imageMaxCount}
                            className={`flex cursor-pointer flex-col items-center border-[1.433px] border-dashed border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-supporting-f5f7fb)] pt-[28px] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] ${imageBoxClassName}`}
                        >
                            <ThemeImg className="size-[17.998px] flex-none" src="/images/owner-notices/icon_image_add.svg" darkSrc="/images/owner-notices/icon_image_add_dark.svg" width={18} height={18} alt=""/>
                            <span className={`mt-[2.99px] font-bold whitespace-nowrap ${captionClassName} ${tertiaryTextClassName}`}>이미지 추가</span>
                        </button>
                        {/* 첨부 이미지. 사진은 미디어 저장소(S3)의 다른 호스트라 next/image 최적화 대신 그대로 그린다. 다크 시안은 border/control 테두리가 있다 */}
                        {images.map(image => (
                            <div key={image.key} className={`relative overflow-hidden bg-[var(--prot-color-supporting-c7c7c7)] dark:border dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] ${imageBoxClassName}`}>
                                <Img className="size-full object-cover" src={image.url} alt=""/>
                                <button
                                    type="button"
                                    aria-label="이미지 빼기"
                                    onClick={() => removeImage(image.key)}
                                    className={`absolute top-[6.12px] left-[68.7px] flex size-[20px] cursor-pointer items-center justify-center font-['Segoe_UI_Symbol',sans-serif] font-normal ${captionClassName} text-[color:var(--prot-color-supporting-6d6d6d)] dark:text-[color:var(--prot-dark-text-secondary)]`}
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex w-[319.928px] flex-none flex-col gap-[15.99px]">
                    {/* 발행 설정. 다크 시안은 그림자가 없다 */}
                    <section aria-labelledby={`${titleInputId}-publish`} className={`px-[19.13px] pt-[17.13px] pb-[11.7px] dark:drop-shadow-none ${sideCardClassName}`}>
                        <h2 id={`${titleInputId}-publish`} className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>발행 설정</h2>
                        <p id={`${titleInputId}-status`} className={`mt-[9.57px] font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>게시 상태</p>
                        <div role="radiogroup" aria-labelledby={`${titleInputId}-status`} className="mt-[5.28px] flex flex-col gap-[8px]">
                            {publishOptions.map(option => {
                                const isSelected = option.key === values.status;
                                return (
                                    <button
                                        key={option.key}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() => setValue('status', option.key)}
                                        className={`${publishOptionClassName} ${isSelected ? selectedOptionClassName : unselectedOptionClassName}`}
                                    >
                                        <span className={`mt-[8.77px] flex size-[17.998px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-8-99914264678955,8.999px)] border-[1.433px] ${isSelected ? 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]' : 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-text-secondary)]'}`}>
                                            {isSelected && <span className="size-[8.999px] rounded-[var(--prot-shared-cornerradius-4-499571323394775,4.5px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>}
                                        </span>
                                        <span className="ml-[10px] flex min-w-0 flex-col gap-[3px]">
                                            <span className={`truncate font-bold ${labelClassName} ${isSelected ? primaryTextClassName : secondaryTextClassName}`}>{FormatNoticeStatus[option.key]}</span>
                                            <span className={`truncate font-normal text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${tertiaryTextClassName}`}>{option.description}</span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="mt-[15px] flex items-start justify-between gap-[12px]">
                            <div className="min-w-0">
                                <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>상단 배너</p>
                                <p className={`mt-[3px] font-normal ${captionClassName} ${tertiaryTextClassName}`}>목록 맨 위에 노출(최대 3개)</p>
                            </div>
                            <button type="button" role="switch" aria-checked={values.isBanner} aria-label="상단 배너" onClick={() => setValue('isBanner', !getValues('isBanner'))} className="mt-[6.28px] flex-none cursor-pointer rounded-full">
                                <SwitchTrack isOn={values.isBanner} size="small"/>
                            </button>
                        </div>
                        {/* Figma 는 상단 배너 줄 1.56px 아래에 그려 상단 배너 설명과 '푸시 알림 발송' 이 붙어보여서 상단 배너 줄 위와 같은 15px 띄운다 (사용자 지시 12-01) */}
                        <div className="mt-[15px] flex items-start justify-between gap-[12px]">
                            <div className="min-w-0">
                                <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>푸시 알림 발송</p>
                                <p className={`mt-[3px] font-normal ${captionClassName} ${tertiaryTextClassName}`}>{values.type === NoticeType.EVENT ? eventPushDescription : '발행 시 회원에게 알림'}</p>
                            </div>
                            <button type="button" role="switch" aria-checked={values.isPush} aria-label="푸시 알림 발송" onClick={() => setValue('isPush', !getValues('isPush'))} className="mt-[6.29px] flex-none cursor-pointer rounded-full">
                                <SwitchTrack isOn={values.isPush} size="small"/>
                            </button>
                        </div>
                    </section>

                    {/* 예약 발행 날짜와 시각 (Figma 13 예약 발행). 브라우저 기본 입력칸이다 */}
                    {values.status === NoticeStatus.SCHEDULED && (
                        <section aria-label="예약 발행 시각" className={`flex flex-wrap gap-[8px] p-[16px] dark:drop-shadow-none ${sideCardClassName}`}>
                            <label className="min-w-0 flex-[145]">
                                <span className={`mb-[8px] block font-bold ${bodySmallClassName} ${primaryTextClassName}`}>발행 날짜</span>
                                <input type="date" {...register('publishDate')} className={`${dateInputClassName} px-[8px]!`}/>
                            </label>
                            <label className="min-w-0 flex-[132]">
                                <span className={`mb-[8px] block font-bold ${bodySmallClassName} ${primaryTextClassName}`}>발행 시각</span>
                                <input type="time" {...register('publishTime')} className={`${dateInputClassName} px-[8px]!`}/>
                            </label>
                            {isPublishAfterEnd && <p className={`basis-full font-normal ${bodySmallClassName} ${errorTextClassName}`}>발행 날짜를 기간 종료일과 같은 날이나 그 전으로 넣어주세요.</p>}
                        </section>
                    )}

                    {/* 노출 대상. 다크 시안은 PROT/Dark/Glass/Surface (아래 그림자와 위쪽 안쪽 밝은 선)이다. 하나 이상 골라야 저장할 수 있다 */}
                    <section aria-labelledby={`${titleInputId}-audience`} className={`px-[18.57px] pt-[16.13px] pb-[14.5px] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] ${sideCardClassName}`}>
                        <h2 id={`${titleInputId}-audience`} className={`ml-[0.56px] font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>노출 대상</h2>
                        <div className="mt-[6.44px] flex flex-col gap-[8px]">
                            {audienceOptions.map(audience => {
                                const isChecked = values.audiences.includes(audience);
                                return (
                                    <button
                                        key={audience}
                                        type="button"
                                        role="checkbox"
                                        aria-checked={isChecked}
                                        onClick={() => toggleAudience(audience)}
                                        className={`${audienceOptionClassName} ${isChecked ? selectedOptionClassName : unselectedOptionClassName}`}
                                    >
                                        {isChecked ? (
                                            <span className="relative size-[15.992px] flex-none rounded-[7.165px] border-[1.433px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                                                <ThemeImg className="absolute top-[1.07px] left-[1.07px] size-[10.991px]" src="/images/owner-notices/icon_checkbox_check.svg" darkSrc="/images/owner-notices/icon_checkbox_check_dark.svg" width={11} height={11} alt=""/>
                                            </span>
                                        ) : (
                                            <span className="size-[16px] flex-none rounded-[4px] border border-[#8a8a8a] dark:border-[#777]"/>
                                        )}
                                        <span className={`min-w-0 flex-1 truncate font-semibold ${labelSmallClassName} ${isChecked ? primaryTextClassName : secondaryTextClassName}`}>{FormatNoticeAudience[audience]}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                </div>
            </div>

            <NoticePreviewPanel
                isOpen={isPreviewOpen}
                onClose={() => setIsPreviewOpen(false)}
                post={{type: values.type, title: values.title, description: values.description, imageUrls: images.map(image => image.url), date: getPreviewDate()}}
            />
        </div>
    );
}

// 수정할 글을 받기 전 모습. 머리 줄과 글 입력 카드, 오른쪽 카드 자리를 그린다
function NoticeFormSkeleton() {
    return (
        <div aria-busy="true" className="px-[28px] pt-[27.57px] pb-[57.9px]">
            <div className="flex h-[37.988px] items-start justify-between gap-[12px]">
                <div className="flex items-start">
                    <Skeleton className="size-[37.988px] rounded-[14.33px]"/>
                    <Skeleton className="mt-[9px] ml-[14px] h-[20px] w-[120px] rounded-[4px]"/>
                </div>
                <Skeleton className="mt-[2.006px] h-[37.988px] w-[360px] rounded-[14.33px]"/>
            </div>
            <div className="mt-[21.54px] flex items-start gap-[15.56px]">
                <div className={writeCardClassName}>
                    <Skeleton className="h-[14px] w-[32px] rounded-[4px]"/>
                    <Skeleton className="mt-[9px] h-[44px] w-[180px] rounded-[14.33px]"/>
                    <Skeleton className="mt-[20px] h-[47.991px] rounded-[17.196px]"/>
                    <Skeleton className="mt-[28px] h-[342.484px] rounded-[17.196px]"/>
                    <Skeleton className="mt-[23px] size-[95.981px] rounded-[17.196px]"/>
                </div>
                <div className="flex w-[319.928px] flex-none flex-col gap-[15.99px]">
                    <Skeleton className="h-[343.44px] rounded-[25.794px]"/>
                    <Skeleton className="h-[230px] rounded-[25.794px]"/>
                </div>
            </div>
        </div>
    );
}
