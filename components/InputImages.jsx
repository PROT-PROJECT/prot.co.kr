import React, {useState, useRef, useEffect} from 'react';

// defaultValue 를 넘기지 않을 때의 초기값. 기본값을 [] 로 쓰면 렌더할 때마다 새 배열이 되어 defaultValue 를 보는 useEffect 가
// 매번 다시 돌고, 그 안의 setCountCall 이 다시 렌더를 불러 끝없이 렌더한다 (Maximum update depth exceeded)
const EMPTY_DEFAULT_VALUE = [];

const InputImages = ({
                         comment=null,
                         defaultValue = EMPTY_DEFAULT_VALUE,
                         required = true,
                         multiple = false,
                         id = 'imgs',
                         onlyShow = false,
                         canRemove = true,
                         max = 10,
                         maxSize = 0,
                         maxWidth = 1920,
                         onChange,
                         onRemove,
                     }) => {

    const [files, setFiles] = useState([]);
    const [countCall, setCountCall] = useState(0);
    const [defaultFiles, setDefaultFiles] = useState(defaultValue);
    const [removeIds, setRemoveIds] = useState([]);
    const inputRef = useRef(null);
    const [target, setTarget] = useState(null);
    const userChanged = useRef(false);

    const change = (event) => {

        const selectedFiles = Array.from(event.target.files);

        event.target.value = null;

        let newFiles = [...files];

        // 파일첨부 최대개수 검사
        if (max && selectedFiles.length > max) {
            alert(`최대 ${max}개의 파일만 업로드할 수 있습니다.`);
            return;
        }

        // 파일 용량 검사
        if (maxSize > 0) {
            const maxBytes = maxSize * 1024 * 1024;
            const oversized = selectedFiles.find(file => file.size > maxBytes);
            if (oversized) {
                alert(`최대 ${maxSize}MB 이하의 파일만 업로드할 수 있습니다.`);
                return;
            }
        }

        const readers = [];
        const images = [];

        let countResize = 0;

        // 여러개 첨부 허용한게 아니라면 파일 첨부할 때마다 기존 목록 초기화
        if(!multiple) {
            userChanged.current = true;
            setDefaultFiles([]);
        }

        selectedFiles.forEach((file, index) => {

            const reader = new FileReader();
            const image = new Image();

            readers.push(reader);
            images.push(image);

            readers[index].readAsDataURL(file);

            readers[index].onload = (readerEvent) => {
                images[index].onload = () => {
                    const result = resizeImage(image);

                    // 여러개 첨부 허용한게 아니라면 파일 첨부할 때마다 기존 목록 초기화
                    if(!multiple)
                        newFiles = [{
                            name: result.name,
                            file: result,
                            url: URL.createObjectURL(result),
                        }];

                    if(multiple)
                        newFiles = [...newFiles, {
                            name: result.name,
                            file: result,
                            url: URL.createObjectURL(result),
                        }];

                    countResize++;

                    if (countResize === selectedFiles.length) {
                        setFiles(newFiles);

                        onChange(newFiles);
                    }

                    return result;
                };
                image.src = readerEvent.target.result;
            };
        });
    };
    const remove = (file, index) => {
        if (file.id) {
            defaultFiles.splice(index, 1);
            setDefaultFiles(defaultFiles);

            removeIds.push(file.id);
            setRemoveIds(removeIds);

            if (onRemove) return onRemove(removeIds);
        }

        files.splice(index, 1);
        setFiles(files);
        onChange(files);
    };

    const resizeImage = (image) => {
        let width = image.width;
        let height = image.height;

        if (width > maxWidth) {
            height = (maxWidth / width) * height;
            width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');
        // JPEG는 투명도를 지원하지 않아 투명 영역이 검게 변하므로 흰 배경을 먼저 채움
        context.fillStyle = '#fff';
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);

        // PNG 무손실 재인코딩은 사진을 원본보다 수 배로 키우므로 JPEG로 인코딩
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        return dataURLToBlob(dataUrl);
    };

    const dataURLToBlob = (dataURI) => {
        const byteString = atob(dataURI.split(',')[1]);
        const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);

        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }

        return new Blob([ab], { type: mimeString });
    };

    useEffect(() => {
        if (userChanged.current) return;
        setCountCall(countCall + 1);

        if(countCall <= 2)
            setDefaultFiles([...defaultValue]);
    }, [defaultValue]);


    return (
        <>
            <div className="m-input-images type01">
                {!onlyShow && (
                    <div className="m-input">
                        <input
                            type="file"
                            id={id}
                            ref={inputRef}
                            onChange={change}
                            accept="image/*"
                            multiple={multiple}
                            style={{ display: 'none' }}
                        />
                        <label htmlFor={id} className="m-btn">
                            <i className="mdi mdi-plus" />
                            사진 등록
                        </label>

                        <p className="m-comment">{comment}</p>
                    </div>
                )}

                {(defaultFiles.length > 0 || files.length > 0) && (
                    <div className="m-files-wrap">
                        <div className="m-files">
                            {defaultFiles.map((file, index) => (
                                <div className="m-file-wrap" key={`default-${index}`}>
                                    <div className="m-file" style={{ backgroundImage: `url(${file?.url})`}} onClick={() => setTarget(file)}
                                    >
                                        {!onlyShow && canRemove && (
                                            <button className="m-btn-remove" onClick={(e) => {e.stopPropagation(); remove(file, index)}} type="button">
                                                <i className="mdi mdi-delete" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {files.map((file, index) => (
                                <div className="m-file-wrap" key={`uploaded-${index}`}>
                                    <div className="m-file" style={{ backgroundImage: `url(${file.url})` }} onClick={() => setTarget(file)}>
                                        {!onlyShow && canRemove && (
                                            <button className="m-btn-remove" onClick={(e) => {e.stopPropagation(); remove(file, index)}} type="button">
                                                <i className="mdi mdi-delete" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {target &&
                <div className="m-input-image-detail">
                    <div className="m-input-image-detail-base" onClick={() => setTarget(null)}></div>
                    <div className="m-input-image-detail-inner">
                        <button className="m-input-image-detail-btn" onClick={() => setTarget(null)}>
                            <i className="mdi mdi-close"></i>
                        </button>

                        <img src={target.url} alt="" style={{width:'auto', height:'auto'}}/>
                    </div>
                </div>
            }
        </>
    );
};

export default InputImages;