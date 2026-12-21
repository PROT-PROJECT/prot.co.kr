import ErrorNotice from "@/components/app/ErrorNotice";

const icon = {src: '/images/app-error/icon_refresh.svg', darkSrc: '/images/app-error/icon_refresh_dark.svg'};

export default function RetryErrorNotice({homePath}) {
    return (
        <ErrorNotice icon={icon} title="다시 시도해주세요" description="예상치 못한 오류가 발생했어요" homePath={homePath}/>
    );
}
