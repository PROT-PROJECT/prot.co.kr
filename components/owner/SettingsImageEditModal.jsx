'use client';

import {useEffect, useId, useRef, useState} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {IMAGE_UPLOAD_ACCEPT} from "@/lib/util/constants";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {closeTopOverlay} from "@/lib/util/overlayStack";
import {clamp} from "@/lib/util/utils";

const toolButtonClassName = 'flex size-[32px] flex-none cursor-pointer items-center justify-center disabled:cursor-default disabled:opacity-40';

const photoAreaPadding = 24;

const initialCropSize = {width: 175, height: 283};
const minCropSize = 32;

const cropKeyStep = 10;

const loadImageBitmap = file => createImageBitmap(file, {imageOrientation: 'from-image'}).catch(() => createImageBitmap(file));

const maxCanvasSide = 4096;

const encodableTypes = ['image/jpeg', 'image/png', 'image/webp'];

const fileExtensions = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'};

const cropHandles = [
    {key: 'top-left', isLeft: true, isTop: true, className: '-top-[12px] -left-[12px] cursor-nwse-resize'},
    {key: 'top-right', isLeft: false, isTop: true, className: '-top-[12px] -right-[12px] cursor-nesw-resize'},
    {key: 'bottom-left', isLeft: true, isTop: false, className: '-bottom-[12px] -left-[12px] cursor-nesw-resize'},
    {key: 'bottom-right', isLeft: false, isTop: false, className: '-right-[12px] -bottom-[12px] cursor-nwse-resize'},
];

const cropCornerClassName = 'pointer-events-none absolute size-[32px] border-white dark:border-[#b8b8b8]';

const cropCorners = [
    {key: 'top-left', className: '-top-px -left-px rounded-tl-[5px] border-t-2 border-l-2'},
    {key: 'top-right', className: '-top-px -right-px rounded-tr-[5px] border-t-2 border-r-2'},
    {key: 'bottom-left', className: '-bottom-px -left-px rounded-bl-[5px] border-b-2 border-l-2'},
    {key: 'bottom-right', className: '-right-px -bottom-px rounded-br-[5px] border-r-2 border-b-2'},
];

const cropEdgeClassName = 'pointer-events-none absolute rounded-full bg-[#ccc] dark:bg-[#b8b8b8]';

const cropEdges = [
    {key: 'top', className: '-top-px left-1/2 h-[2px] w-[30px] -translate-x-1/2'},
    {key: 'left', className: 'top-1/2 -left-px h-[30px] w-[2px] -translate-y-1/2'},
    {key: 'right', className: 'top-1/2 -right-px h-[30px] w-[2px] -translate-y-1/2'},
];

const redrawCanvas = (canvas, width, height, draw) => {
    const source = document.createElement('canvas');
    source.width = canvas.width;
    source.height = canvas.height;
    source.getContext('2d').drawImage(canvas, 0, 0);
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), source);
};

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

const cropCanvas = (canvas, crop) => {
    const x = Math.round(crop.x * canvas.width);
    const y = Math.round(crop.y * canvas.height);
    const width = clamp(Math.round(crop.width * canvas.width), 1, canvas.width - x);
    const height = clamp(Math.round(crop.height * canvas.height), 1, canvas.height - y);
    redrawCanvas(canvas, width, height, (context, source) => context.drawImage(source, x, y, width, height, 0, 0, width, height));
};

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

const getInitialCrop = displaySize => {
    const width = Math.min(initialCropSize.width / displaySize.width, 1);
    const height = Math.min(initialCropSize.height / displaySize.height, 1);
    return {x: (1 - width) / 2, y: (1 - height) / 2, width, height};
};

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

export default function SettingsImageEditModal({isOpen, onClose, maxFileCount, exceedMessage, onAddPhoto}) {
    const titleId = useId();
    const fileInputRef = useRef(null);
    const photoAreaRef = useRef(null);
    const canvasRef = useRef(null);
    const [queuedFiles, setQueuedFiles] = useState([]);
    const [pickedCount, setPickedCount] = useState(0);
    const [photo, setPhoto] = useState(null);
    const [crop, setCrop] = useState(null);
    const [photoAreaSize, setPhotoAreaSize] = useState({width: 0, height: 0});
    const [isAdding, setIsAdding] = useState(false);

    const currentFile = queuedFiles.length > 0 ? queuedFiles[0] : null;
    const isPhotoReady = currentFile !== null && photo !== null && photo.file === currentFile;
    const isCropMode = crop !== null;

    useEffect(() => {
        if (!isOpen) return;
        setQueuedFiles([]);
        setPickedCount(0);
        setCrop(null);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const closeOnEscape = event => {
            if (event.key === 'Escape') closeTopOverlay();
        };
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [isOpen]);

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setPhotoAreaSize({width: entry.contentRect.width, height: entry.contentRect.height}));
        observer.observe(photoAreaRef.current);
        return () => observer.disconnect();
    }, []);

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
            showAlert({title: '사진을 열 수 없어요.', description: currentFile.name});
            setQueuedFiles(files => files.slice(1));
        });
        return () => {
            isCancelled = true;
        };
    }, [currentFile]);

    const displayScale = isPhotoReady
        ? Math.max(Math.min((photoAreaSize.width - photoAreaPadding * 2) / photo.width, (photoAreaSize.height - photoAreaPadding * 2) / photo.height, 1), 0)
        : 0;
    const displaySize = isPhotoReady ? {width: photo.width * displayScale, height: photo.height * displayScale} : null;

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

            <div ref={photoAreaRef} className="relative flex h-[418px] items-center justify-center rounded-t-[24px] bg-linear-to-b from-white to-[#999] shadow-[0px_-10px_30px_0px_rgba(23,23,23,0.2)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] dark:shadow-none">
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

function CropBox({crop, displaySize, onChange}) {
    const dragRef = useRef(null);

    const startDrag = (event, handle) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = {pointerId: event.pointerId, handle, startX: event.clientX, startY: event.clientY, startCrop: crop};
    };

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
