import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import {settingsCardButtonClassName, settingsCardClassName} from "@/components/owner/ownerClassNames";

export const settingsQrCardClassName = `flex items-start gap-[24px] p-[24px] ${settingsCardClassName}`;

export function SettingsQrImageSkeleton() {
    return <Skeleton className="size-[180px] flex-none rounded-[12px]"/>;
}

export function SettingsQrImage({qrImage, alt}) {
    if (qrImage === null) return <SettingsQrImageSkeleton/>;

    return <Img src={qrImage.imageUrl} alt={alt} className="size-[180px] flex-none rounded-[12px] bg-white"/>;
}

export function SettingsQrSaveButton({qrImage, fileName}) {
    if (qrImage === null) return <span aria-disabled="true" className={`${settingsCardButtonClassName} cursor-default opacity-50`}>이미지 저장</span>;

    return <a href={qrImage.imageUrl} download={fileName} className={settingsCardButtonClassName}>이미지 저장</a>;
}
