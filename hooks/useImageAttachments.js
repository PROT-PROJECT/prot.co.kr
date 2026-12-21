import {useEffect, useRef, useState} from "react";
import {showAlert} from "@/lib/util/dialog";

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

    const addFiles = (event) => {
        const files = [...event.target.files];
        event.target.value = '';

        const addableFiles = files.slice(0, maxCount - images.length);
        if (addableFiles.length < files.length) showAlert({title: exceedMessage});

        const newImages = addableFiles.map(toNewImage);
        setImages(previousImages => [...previousImages, ...newImages]);
    };

    const addFile = (file) => {
        const newImage = toNewImage(file);
        setImages(previousImages => [...previousImages, newImage]);
    };

    const removeImage = (imageKey) => {
        setImages(previousImages => previousImages.filter(image => image.key !== imageKey));
    };

    return {images, addFiles, addFile, removeImage, createPreviewUrl};
}
