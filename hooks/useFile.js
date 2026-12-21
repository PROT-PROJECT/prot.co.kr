import {useCallback} from "react";

export const FileType = {
    EXCEL: '.xlsx',
    IMAGE: 'image/jpeg, image/png, image/gif, image/webp, image/svg+xml, image/bmp, image/heic, image/heif, image/avif, .jpg, .jpeg, .png, .gif, .webp, .svg, .bmp, .heic, .heif, .avif',
    DOCS: 'image/jpeg, image/png, image/gif, image/webp, image/bmp, .jpg, .jpeg, .png, .gif, .webp, .bmp, application/pdf, .pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document, .doc, .docx, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, .xls, .xlsx, application/hwp, .hwp, .hwpx'
}

export default function useFile() {

    const open = useCallback((fileType = FileType.IMAGE, multiple = false) => {
        return new Promise((resolve, reject) => {
            const input = document.createElement('input');
            input.type = 'file';
            if (fileType) {
                input.accept = fileType;
            }
            if (multiple) {
                input.multiple = true;
            }
            input.style.display = 'none';

            const cleanup = () => {
                input.removeEventListener('change', handleChange);
                window.removeEventListener('focus', handleCancel);
                if (input.parentNode) {
                    document.body.removeChild(input);
                }
            };

            const handleCancel = () => {
                setTimeout(() => {
                    if (input.files.length === 0) {
                        cleanup();
                        reject(new Error('파일 선택이 취소되었습니다.'));
                    }
                }, 300);
            };

            const handleChange = (e) => {
                const files = e.target.files;
                cleanup();
                if (files.length > 0) {
                    resolve(Array.from(files));
                } else {
                    reject(new Error('파일을 찾을 수 없습니다.'));
                }
            };

            input.addEventListener('change', handleChange);
            window.addEventListener('focus', handleCancel, { once: true });

            document.body.appendChild(input);
            input.click();
        });
    }, []);

    return {
        open,
    };
}
