'use client';

import {useEffect, useId, useRef, useState} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {IMAGE_UPLOAD_ACCEPT} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {closeTopOverlay} from "@/lib/util/overlayStack";
import {clamp} from "@/lib/util/utils";

// 헬스장 사진 편집 모달. Figma 설정01.2 _ image_edit_modal(1:15340), 설정01.3 _ image_edit_modal(1:15356), 다크(31:37806, 31:37822) 939x506
// 두 프레임은 같은 모달의 두 상태다. 01.2 는 기본, 01.3 은 자르기 도구(빨간 crop 아이콘)를 고른 상태로 도구 줄 위에 취소, 완료가 생긴다
//   10 보조 상태 섹션의 active, default 칩(1:15291, 1:15301, 1:15311, 1:15321)이 세 도구의 고른 모습인데, 이 모달 도구 줄(아이콘 32px, 테두리 없음)과 모양이 달라(아이콘 24px, 테두리 1px) 고른 색만 자르기 아이콘에 맞춰 썼다
// 여는 연결, 딤, 닫는 버튼이 Figma 에 없다. 대표 웹의 다른 가운데 모달(회원권추가 1:14977)과 같은 딤 rgba(0,0,0,0.45), DISSOLVE 0.3초 EASE_OUT 을 쓰고,
//   닫을 버튼이 없어서 딤, Esc, 기기 뒤로가기로 닫는다 (requestClose)
//   자르는 중이면 자르기만 취소하고, 추가하지 않은 사진이 있으면 공용 확인 모달로 한 번 묻는다. 사진을 만드는 동안은 닫지 않는다
//   Esc 는 맨 위에 뜬 화면을 닫는다 (closeTopOverlay). 이 모달 위에 알림이나 확인 모달이 떠 있으면 그 모달이 닫힌다
// 편집 흐름. 편집한 사진의 모습이 Figma 에 없어 정했다 (정해야할것 대표-10)
//   사진 칸은 처음에 Figma 대로 비어 있고(회색 그라데이션, 다크는 background/secondary), 사진 추가하기를 누르면 기기 파일 고르기를 띄운다
//   고른 사진은 사진 칸 가운데에 원래 비율로 보이고(둘레 24px), 도구로 고친 뒤 사진 추가하기를 누르면 쓰는 쪽(헬스장 정보)에 넘긴다. 고치지 않은 사진은 고른 파일 그대로 넘긴다
//   헬스장 사진은 여러 장을 고를 수 있어 한 장씩 차례로 보여 주고, 사진 추가하기를 누를 때마다 다음 사진으로 넘어가 마지막 사진을 넘기면 닫는다. 여러 장이면 몇 번째 사진인지 왼쪽 아래에 적는다
//   로고는 한 장을 고른다. 남은 자리(헬스장 사진 10장)보다 많이 고르면 앞에서부터 남은 만큼만 받고 알림을 띄운다
//   사진이 없을 때는 도구를 누를 수 없고, 자르는 중에는 사진 추가하기를 누를 수 없다 (완료나 취소를 먼저 누른다)
// 도구는 사진에 바로 적용한다 (캔버스). 서버에 올리는 것은 헬스장 정보의 변경사항 저장이다
//   자르기: 사진 위에 자르기 틀을 띄운다. 틀 안을 끌면 옮기고 네 모서리를 끌면 크기를 바꾸며, 키보드 방향키로도 옮긴다. 완료를 누르면 틀 안만 남기고, 취소를 누르면 그대로 둔다
//     틀 처음 크기는 같은 섹션의 crop_area(1:15332, 175x283)이고, 사진이 더 작으면 사진 크기로 줄인다. 틀 모서리와 변 가운데 선은 crop_area 그림을 틀 크기에 맞춰 그린 것이다
//     잘려 나갈 곳이 보이게 틀 밖의 사진을 모달 딤과 같은 색으로 덮는다 (Figma 에 없다)
//   좌우 반전은 사진을 좌우로 뒤집고, 회전은 왼쪽으로 90도 돌린다 (Figma 아이콘 rotate_90_degrees_ccw). 자르는 중에 누르면 자르기를 취소하고 적용한다
//   고친 사진은 고른 파일과 같은 형식(jpg, png, webp)으로 만든다. 브라우저가 GIF 를 만들 수 없어 GIF 는 PNG 로 만들고 움직이는 GIF 는 첫 장면만 남는다
//   긴 변이 4096px 를 넘는 사진은 줄여서 편집한다 (maxCanvasSide)

const toolButtonClassName = 'flex size-[32px] flex-none cursor-pointer items-center justify-center disabled:cursor-default disabled:opacity-40';

// 사진 칸 안에서 사진 둘레에 남기는 여백
const photoAreaPadding = 24;

// 자르기 틀 처음 크기 (Figma crop_area)와 가장 작은 크기 (화면 px)
const initialCropSize = {width: 175, height: 283};
const minCropSize = 32;

// 방향키 한 번에 자르기 틀을 옮기는 거리 (화면 px)
const cropKeyStep = 10;

// 휴대폰 사진의 회전 정보(EXIF)를 따라 세워 읽는다. 이 옵션을 모르는 브라우저(크롬 111, 사파리 15 이하)는 옵션 없이 다시 읽는다
const loadImageBitmap = file => createImageBitmap(file, {imageOrientation: 'from-image'}).catch(() => createImageBitmap(file));

// 편집할 사진의 긴 변 최대 길이 (px). 아이폰 사파리는 캔버스가 약 1,670만 화소(4096x4096)를 넘으면 그리지 못해서 큰 사진은 줄여 편집한다
// 고치지 않은 사진은 고른 파일 그대로 넣어 줄어들지 않는다
const maxCanvasSide = 4096;

// 고친 사진을 만들 형식. 고른 파일이 이 형식이 아니면(GIF) PNG 로 만든다
const encodableTypes = ['image/jpeg', 'image/png', 'image/webp'];

const fileExtensions = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'};

// 자르기 틀 모서리 (끌어서 크기를 바꾸는 곳). isLeft, isTop 은 그 모서리가 옮기는 변이다
const cropHandles = [
    {key: 'top-left', isLeft: true, isTop: true, className: '-top-[12px] -left-[12px] cursor-nwse-resize'},
    {key: 'top-right', isLeft: false, isTop: true, className: '-top-[12px] -right-[12px] cursor-nesw-resize'},
    {key: 'bottom-left', isLeft: true, isTop: false, className: '-bottom-[12px] -left-[12px] cursor-nesw-resize'},
    {key: 'bottom-right', isLeft: false, isTop: false, className: '-right-[12px] -bottom-[12px] cursor-nwse-resize'},
];

// crop_area 그림의 모서리 선 (흰 선, 다크는 #b8b8b8). 선 두께 2px 가 틀 변에 반씩 걸친다
const cropCornerClassName = 'pointer-events-none absolute size-[32px] border-white dark:border-[#b8b8b8]';

const cropCorners = [
    {key: 'top-left', className: '-top-px -left-px rounded-tl-[5px] border-t-2 border-l-2'},
    {key: 'top-right', className: '-top-px -right-px rounded-tr-[5px] border-t-2 border-r-2'},
    {key: 'bottom-left', className: '-bottom-px -left-px rounded-bl-[5px] border-b-2 border-l-2'},
    {key: 'bottom-right', className: '-right-px -bottom-px rounded-br-[5px] border-r-2 border-b-2'},
];

// crop_area 그림의 변 가운데 선 (위, 왼쪽, 오른쪽. #ccc, 다크는 #b8b8b8)
const cropEdgeClassName = 'pointer-events-none absolute rounded-full bg-[#ccc] dark:bg-[#b8b8b8]';

const cropEdges = [
    {key: 'top', className: '-top-px left-1/2 h-[2px] w-[30px] -translate-x-1/2'},
    {key: 'left', className: 'top-1/2 -left-px h-[30px] w-[2px] -translate-y-1/2'},
    {key: 'right', className: 'top-1/2 -right-px h-[30px] w-[2px] -translate-y-1/2'},
];

// 캔버스 그림을 새 크기로 다시 그린다. draw(context, source) 가 지금 그림(source)을 새 크기 캔버스에 그린다
const redrawCanvas = (canvas, width, height, draw) => {
    const source = document.createElement('canvas');
    source.width = canvas.width;
    source.height = canvas.height;
    source.getContext('2d').drawImage(canvas, 0, 0);
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), source);
};

// 왼쪽으로 90도 돌린다. 원래 (x, y) 는 (y, 원래 폭 - x) 로 간다
const rotateCanvasLeft = canvas => redrawCanvas(canvas, canvas.height, canvas.width, (context, source) => {
    context.translate(0, source.width);
    context.rotate(-Math.PI / 2);
    context.drawImage(source, 0, 0);
});

const flipCanvas = canvas => redrawCanvas(canvas, canvas.width, canvas.height, (context, source) => {
    context.translate(source.width, 0);
    context.scale(-1, 1);
    context.drawImage(source, 0, 0);
});

// crop: 사진 크기에 대한 비율 {x, y, width, height}
const cropCanvas = (canvas, crop) => {
    const x = Math.round(crop.x * canvas.width);
    const y = Math.round(crop.y * canvas.height);
    const width = clamp(Math.round(crop.width * canvas.width), 1, canvas.width - x);
    const height = clamp(Math.round(crop.height * canvas.height), 1, canvas.height - y);
    redrawCanvas(canvas, width, height, (context, source) => context.drawImage(source, x, y, width, height, 0, 0, width, height));
};

// 고친 사진을 파일로 만든다. 형식과 이름은 고른 파일을 따르고, 만들 수 없는 형식(GIF)은 PNG 로 만든다
// 브라우저가 그 형식을 만들지 못하면 PNG 로 만들어 주므로 받은 형식으로 이름 끝을 맞춘다. 만들지 못하면(사진이 너무 큼) null 이다
const canvasToFile = (canvas, file) => new Promise(resolve => {
    const type = encodableTypes.includes(file.type) ? file.type : 'image/png';
    canvas.toBlob(blob => {
        if (blob === null) {
            resolve(null);
            return;
        }
        const name = blob.type === file.type ? file.name : `${file.name.replace(/\.[^.]*$/, '')}.${fileExtensions[blob.type]}`;
        resolve(new File([blob], name, {type: blob.type}));
    }, type, 0.92);
});

// 자르기 틀 처음 자리. 사진 가운데에 Figma 크기로 둔다 (사진이 더 작으면 사진 크기)
const getInitialCrop = displaySize => {
    const width = Math.min(initialCropSize.width / displaySize.width, 1);
    const height = Math.min(initialCropSize.height / displaySize.height, 1);
    return {x: (1 - width) / 2, y: (1 - height) / 2, width, height};
};

// 끈 만큼 옮기거나 크기를 바꾼 자르기 틀. dx, dy 는 사진 크기에 대한 비율이고 handle 이 null 이면 옮긴다. 사진 밖으로 나가지 않는다
const getDraggedCrop = (startCrop, handle, dx, dy, displaySize) => {
    if (handle === null) {
        return {...startCrop, x: clamp(startCrop.x + dx, 0, 1 - startCrop.width), y: clamp(startCrop.y + dy, 0, 1 - startCrop.height)};
    }

    const minWidth = Math.min(minCropSize / displaySize.width, startCrop.width);
    const minHeight = Math.min(minCropSize / displaySize.height, startCrop.height);
    let left = startCrop.x;
    let right = startCrop.x + startCrop.width;
    let top = startCrop.y;
    let bottom = startCrop.y + startCrop.height;
    if (handle.isLeft) left = clamp(left + dx, 0, right - minWidth);
    else right = clamp(right + dx, left + minWidth, 1);
    if (handle.isTop) top = clamp(top + dy, 0, bottom - minHeight);
    else bottom = clamp(bottom + dy, top + minHeight, 1);
    return {x: left, y: top, width: right - left, height: bottom - top};
};

// isOpen: 열림 여부, onClose: 닫기 (딤, Esc, 마지막 사진을 넘긴 뒤)
// maxFileCount: 고를 수 있는 사진 수 (로고 1, 헬스장 사진은 남은 자리). 1 이면 파일 고르기에서 한 장만 고른다
// exceedMessage: 남은 자리보다 많이 골랐을 때 알림 문구, onAddPhoto(file): 사진 추가하기로 넘기는 사진 파일 (한 장씩)
export default function SettingsImageEditModal({isOpen, onClose, maxFileCount, exceedMessage, onAddPhoto}) {
    const titleId = useId();
    const fileInputRef = useRef(null);
    const photoAreaRef = useRef(null);
    const canvasRef = useRef(null);
    // 아직 넘기지 않은 고른 파일. 첫 파일이 지금 편집 중인 사진이다
    const [queuedFiles, setQueuedFiles] = useState([]);
    const [pickedCount, setPickedCount] = useState(0);
    // 캔버스에 그린 사진 {file, width, height, isEdited}. 지금 파일을 다 그리기 전에는 그 전 파일이다
    const [photo, setPhoto] = useState(null);
    // 자르기 틀 (사진 크기에 대한 비율 {x, y, width, height}). 자르기 상태가 아니면 null
    const [crop, setCrop] = useState(null);
    const [photoAreaSize, setPhotoAreaSize] = useState({width: 0, height: 0});
    const [isAdding, setIsAdding] = useState(false);

    const currentFile = queuedFiles.length > 0 ? queuedFiles[0] : null;
    const isPhotoReady = currentFile !== null && photo !== null && photo.file === currentFile;
    const isCropMode = crop !== null;

    // 열 때마다 빈 사진 칸(01.2)으로 시작한다
    useEffect(() => {
        if (!isOpen) return;
        setQueuedFiles([]);
        setPickedCount(0);
        setCrop(null);
    }, [isOpen]);

    // 모달 안에 닫는 버튼이 Figma 에 없어서 키보드로는 Esc 로 닫는다. 위에 뜬 알림, 확인 모달이 있으면 그것부터 닫는다
    useEffect(() => {
        if (!isOpen) return;
        const closeOnEscape = event => {
            if (event.key === 'Escape') closeTopOverlay();
        };
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [isOpen]);

    // 사진 칸 크기 (모달 폭은 화면 폭을 따른다). 사진을 그릴 크기를 정한다
    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setPhotoAreaSize({width: entry.contentRect.width, height: entry.contentRect.height}));
        observer.observe(photoAreaRef.current);
        return () => observer.disconnect();
    }, []);

    // 다음 사진을 캔버스에 그린다. 열 수 없는 파일은 알리고 건너뛴다
    useEffect(() => {
        if (currentFile === null) return;
        let isCancelled = false;
        loadImageBitmap(currentFile).then(bitmap => {
            if (isCancelled) {
                bitmap.close();
                return;
            }
            const canvas = canvasRef.current;
            const scale = Math.min(maxCanvasSide / Math.max(bitmap.width, bitmap.height), 1);
            canvas.width = Math.round(bitmap.width * scale);
            canvas.height = Math.round(bitmap.height * scale);
            canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            bitmap.close();
            setPhoto({file: currentFile, width: canvas.width, height: canvas.height, isEdited: false});
            setCrop(null);
        }, () => {
            if (isCancelled) return;
            setQueuedFiles(files => files.slice(1));
            showConfirm({title: '이미지를 올리지 못했습니다', description: `파일을 열 수 없습니다. 다른 사진을 선택하거나 다시 시도해 주세요. (${currentFile.name})`, confirmLabel: '다시 선택'})
                .then(isRetry => isRetry && fileInputRef.current.click());
        });
        return () => {
            isCancelled = true;
        };
    }, [currentFile]);

    // 사진 칸 둘레 여백 안에 원래 비율로 들어가는 크기. 작은 사진은 키우지 않는다
    const displayScale = isPhotoReady
        ? Math.max(Math.min((photoAreaSize.width - photoAreaPadding * 2) / photo.width, (photoAreaSize.height - photoAreaPadding * 2) / photo.height, 1), 0)
        : 0;
    const displaySize = isPhotoReady ? {width: photo.width * displayScale, height: photo.height * displayScale} : null;

    // 딤, Esc, 기기 뒤로가기. 자르는 중이면 자르기만 취소하고, 추가하지 않은 사진이 있으면 버릴지 묻는다
    const requestClose = async () => {
        if (isAdding) return;
        if (isCropMode) {
            setCrop(null);
            return;
        }
        if (currentFile !== null) {
            const isConfirmed = await showConfirm({
                title: '사진 편집을 그만둘까요?',
                description: '사진 추가하기를 누르지 않은 사진은 추가되지 않아요.',
                confirmLabel: '그만두기',
                cancelLabel: '계속 편집',
                isDestructive: true,
            });
            if (!isConfirmed) return;
        }
        onClose();
    };

    const selectFiles = event => {
        const files = [...event.target.files];
        event.target.value = '';
        if (files.length === 0) return;

        const addableFiles = files.slice(0, maxFileCount);
        if (addableFiles.length < files.length) showAlert({title: exceedMessage});
        setPickedCount(addableFiles.length);
        setQueuedFiles(addableFiles);
    };

    // 캔버스 그림을 고친 뒤 크기를 다시 읽는다
    const editPhoto = edit => {
        const canvas = canvasRef.current;
        edit(canvas);
        setPhoto(current => ({...current, width: canvas.width, height: canvas.height, isEdited: true}));
    };

    const applyCrop = () => {
        editPhoto(canvas => cropCanvas(canvas, crop));
        setCrop(null);
    };

    const flipPhoto = () => {
        setCrop(null);
        editPhoto(flipCanvas);
    };

    const rotatePhoto = () => {
        setCrop(null);
        editPhoto(rotateCanvasLeft);
    };

    // 지금 사진을 넘기고 다음 사진으로 간다. 마지막 사진이면 닫는다
    const addCurrentPhoto = async () => {
        setIsAdding(true);
        const file = photo.isEdited ? await canvasToFile(canvasRef.current, photo.file) : photo.file;
        setIsAdding(false);
        if (file === null) {
            showAlert({title: '편집한 사진을 만들지 못했어요.', description: '사진 크기를 줄여 다시 시도해주세요.'});
            return;
        }

        onAddPhoto(file);
        if (queuedFiles.length === 1) onClose();
        else setQueuedFiles(files => files.slice(1));
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={requestClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="max-w-[939px] rounded-[28px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-background-main)]"
        >
            <h2 id={titleId} className="sr-only">사진 편집</h2>

            {/* 사진 칸. 다크 시안은 그라데이션과 그림자가 없다. 고른 사진은 가운데에 원래 비율로 그린다 */}
            <div ref={photoAreaRef} className="relative flex h-[418px] items-center justify-center rounded-t-[24px] bg-linear-to-b from-white to-[#999] shadow-[0px_-10px_30px_0px_rgba(23,23,23,0.2)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] dark:shadow-none">
                {/* 캔버스는 사진을 고르기 전에도 둬야 그릴 수 있어서 숨겨 둔다 */}
                <div className={`relative ${isPhotoReady ? '' : 'hidden'}`} style={displaySize === null ? undefined : {width: displaySize.width, height: displaySize.height}}>
                    <canvas ref={canvasRef} role="img" aria-label="편집 중인 사진" className="block size-full"/>
                    {isCropMode && isPhotoReady && <CropBox crop={crop} displaySize={displaySize} onChange={setCrop}/>}
                </div>
            </div>

            <div className="relative h-[88px]">
                {pickedCount > 1 && currentFile !== null && (
                    <p className="absolute top-[36px] left-[24px] font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                        {pickedCount - queuedFiles.length + 1}/{pickedCount}
                    </p>
                )}

                {isCropMode && (
                    <div className="absolute top-[36px] left-[calc(50%+0.5px)] flex w-[350px] -translate-x-1/2 items-center justify-between font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-supporting-333333)] dark:text-[color:var(--prot-dark-text-primary)]">
                        <button type="button" onClick={() => setCrop(null)} className="cursor-pointer whitespace-nowrap">취소</button>
                        <button type="button" onClick={applyCrop} className="cursor-pointer whitespace-nowrap">완료</button>
                    </div>
                )}

                <div role="toolbar" aria-label="사진 편집 도구" className="absolute bottom-[20px] left-[calc(50%+0.5px)] flex -translate-x-1/2 items-center gap-[24px] rounded-[17px] bg-[var(--prot-color-surface-default)] px-[20px] py-[8px] dark:bg-[var(--prot-dark-surface-elevated)]">
                    <button type="button" aria-label="자르기" aria-pressed={isCropMode} disabled={!isPhotoReady || isAdding} onClick={() => setCrop(crop ?? getInitialCrop(displaySize))} className={toolButtonClassName}>
                        {/* 고른 자르기 아이콘은 다크 시안에서도 같은 그림이다 */}
                        {isCropMode ? (
                            <Img className="size-[32px]" src="/images/owner-settings/icon_crop_active.svg" width={32} height={32} alt=""/>
                        ) : (
                            <ThemeImg className="size-[32px]" src="/images/owner-settings/icon_crop.svg" darkSrc="/images/owner-settings/icon_crop_dark.svg" width={32} height={32} alt=""/>
                        )}
                    </button>
                    <button type="button" aria-label="좌우 반전" disabled={!isPhotoReady || isAdding} onClick={flipPhoto} className={toolButtonClassName}>
                        <ThemeImg className="size-[32px]" src="/images/owner-settings/icon_flip.svg" darkSrc="/images/owner-settings/icon_flip_dark.svg" width={32} height={32} alt=""/>
                    </button>
                    <button type="button" aria-label="왼쪽으로 회전" disabled={!isPhotoReady || isAdding} onClick={rotatePhoto} className={toolButtonClassName}>
                        <ThemeImg className="size-[32px]" src="/images/owner-settings/icon_rotate.svg" darkSrc="/images/owner-settings/icon_rotate_dark.svg" width={32} height={32} alt=""/>
                    </button>
                </div>

                {/* 밝은 시안은 따로 그린 버튼(여백 15px, 간격 5px, 그림자), 다크 시안은 PROT / Controls (Kind=Save, 여백 14px, 간격 8px, 그림자 없음)이다. 글자는 수정본 대로 Label small SemiBold(12px)다
                    사진을 고르기 전에는 파일 고르기를 띄우고, 고른 뒤에는 지금 사진을 넘긴다
                    닫히는 전환(0.3초) 동안에도 눌리므로 닫힌 뒤에는 막는다. 막지 않으면 마지막 사진을 두 번 누를 때 닫힌 쪽(로고)에 한 번 더 들어간다 */}
                <input ref={fileInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} multiple={maxFileCount > 1} onChange={selectFiles} className="hidden"/>
                <button
                    type="button"
                    onClick={currentFile === null ? () => fileInputRef.current.click() : addCurrentPhoto}
                    disabled={!isOpen || (currentFile !== null && (!isPhotoReady || isCropMode || isAdding))}
                    className="absolute top-[25px] right-[19px] flex h-[42px] cursor-pointer items-center gap-[var(--prot-shared-itemspacing-5,5px)] rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] bg-[var(--prot-color-brand-primary)] px-[var(--prot-shared-paddingleft-15,15px)] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:opacity-40 dark:right-[18px] dark:gap-[8px] dark:bg-[var(--prot-dark-brand-primary)] dark:px-[14px] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none"
                >
                    <ThemeImg className="size-[16px] flex-none" src="/images/owner-settings/icon_save.svg" darkSrc="/images/owner-settings/icon_save_dark.svg" width={16} height={16} alt=""/>
                    사진 추가하기
                </button>
            </div>
        </CenterModal>
    );
}

// 자르기 틀. 틀 안을 끌면 옮기고 네 모서리를 끌면 크기를 바꾼다. 마우스와 손가락 모두 받는다 (pointer 이벤트)
// crop: 사진 크기에 대한 비율 {x, y, width, height}, displaySize: 화면에 그린 사진 크기 {width, height}, onChange(crop)
function CropBox({crop, displaySize, onChange}) {
    // 끄는 중인 {pointerId, handle(null 이면 옮기기), startX, startY, startCrop}
    const dragRef = useRef(null);

    const startDrag = (event, handle) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {pointerId: event.pointerId, handle, startX: event.clientX, startY: event.clientY, startCrop: crop};
    };

    // 모서리에서 시작한 끌기도 틀이 받는다 (모서리의 pointer 이벤트가 틀로 올라온다)
    const drag = event => {
        const dragState = dragRef.current;
        if (dragState === null || dragState.pointerId !== event.pointerId) return;
        const dx = (event.clientX - dragState.startX) / displaySize.width;
        const dy = (event.clientY - dragState.startY) / displaySize.height;
        onChange(getDraggedCrop(dragState.startCrop, dragState.handle, dx, dy, displaySize));
    };

    const endDrag = event => {
        if (dragRef.current !== null && dragRef.current.pointerId === event.pointerId) dragRef.current = null;
    };

    const moveByKey = event => {
        const steps = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
        if (steps === undefined) return;
        event.preventDefault();
        onChange(getDraggedCrop(crop, null, steps[0] * cropKeyStep / displaySize.width, steps[1] * cropKeyStep / displaySize.height, displaySize));
    };

    const boxStyle = {
        left: `${crop.x * 100}%`,
        top: `${crop.y * 100}%`,
        width: `${crop.width * 100}%`,
        height: `${crop.height * 100}%`,
    };

    return (
        <>
            {/* 틀 밖의 사진을 덮는 딤. 틀 둘레 그림자를 사진 칸 안에서만 보이게 자른다 */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" style={boxStyle}/>
            </div>
            <div
                role="group"
                tabIndex={0}
                aria-label="자를 영역 (방향키로 옮기기)"
                onPointerDown={event => startDrag(event, null)}
                onPointerMove={drag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={moveByKey}
                className="absolute cursor-move touch-none outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgba(245,67,54,0.4)]"
                style={boxStyle}
            >
                {cropCorners.map(corner => <span key={corner.key} className={`${cropCornerClassName} ${corner.className}`}/>)}
                {cropEdges.map(edge => <span key={edge.key} className={`${cropEdgeClassName} ${edge.className}`}/>)}
                {cropHandles.map(handle => (
                    <span key={handle.key} aria-hidden="true" onPointerDown={event => startDrag(event, handle)} className={`absolute size-[24px] ${handle.className}`}/>
                ))}
            </div>
        </>
    );
}
