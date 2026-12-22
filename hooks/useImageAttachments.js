import {useEffect, useRef, useState} from "react";
import {showAlert} from "@/lib/util/dialog";

/*
 * 여러 장 사진 첨부 칸의 사진 목록 (트레이너앱 프로필 편집 사진 칸, 대표 웹 공지 작성, 수정 이미지, 대표 웹 헬스장 사진, 관리자 수정 패널 사진 칸)
 * 사진 하나는 {key, id(남긴 사진), url(남긴 사진 주소 또는 고른 파일 미리보기 주소), file(새 사진)} 이다
 * 고른 파일은 남은 자리(maxCount)만큼 순서대로 더하고, 넘치면 exceedMessage 알림을 띄운다. 같은 사진을 다시 고를 수 있게 고른 값을 비운다 (addFiles)
 * 대표 웹 이미지 편집 모달처럼 고른 사진을 고친 뒤 한 장씩 넘기는 곳은 addFile 로 더한다. 남은 자리는 넘기는 쪽이 먼저 맞춘다
 * 만든 미리보기 주소는 화면을 떠날 때 모두 돌려준다 (createPreviewUrl 로 만든 다른 미리보기 주소도 같이)
 * initialImages: 처음 사진 (서버 이미지 {id, url} 배열), maxCount: 최대 장 수, exceedMessage: 넘칠 때 알림 문구
 */

// 저장 요청 값. 남긴 사진은 {id}, 새 사진은 파일이고, 한 장도 없으면 null (서버 UseMedia 가 모두 지운다)
export const toImageParams = (images) => (images.length > 0 ? images.map(image => (image.file === null ? {id: image.id} : image.file)) : null);

const toKeptImage = (img) => ({key: `kept-${img.id}`, id: img.id, url: img.url, file: null});

export default function useImageAttachments({initialImages, maxCount, exceedMessage}) {
    const [images, setImages] = useState(() => initialImages.map(toKeptImage));
    const imageKeyRef = useRef(0);
    const previewUrlsRef = useRef([]);

    useEffect(() => () => previewUrlsRef.current.forEach(url => URL.revokeObjectURL(url)), []);

    const createPreviewUrl = (file) => {
        const url = URL.createObjectURL(file);
        previewUrlsRef.current.push(url);
        return url;
    };

    const toNewImage = (file) => {
        imageKeyRef.current += 1;
        return {key: `new-${imageKeyRef.current}`, id: null, url: createPreviewUrl(file), file};
    };

    // 파일 고르기 입력칸의 onChange
    const addFiles = (event) => {
        const files = [...event.target.files];
        event.target.value = '';

        const addableFiles = files.slice(0, maxCount - images.length);
        if (addableFiles.length < files.length) showAlert({title: exceedMessage});

        const newImages = addableFiles.map(toNewImage);
        setImages(previousImages => [...previousImages, ...newImages]);
    };

    // 사진 파일 한 장을 뒤에 더한다
    const addFile = (file) => {
        const newImage = toNewImage(file);
        setImages(previousImages => [...previousImages, newImage]);
    };

    const removeImage = (imageKey) => {
        setImages(previousImages => previousImages.filter(image => image.key !== imageKey));
    };

    return {images, addFiles, addFile, removeImage, createPreviewUrl};
}
