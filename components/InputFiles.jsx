import React, { useState, useRef, useEffect } from 'react';

// defaultValue 를 넘기지 않을 때의 초기값. 기본값을 [] 로 쓰면 렌더할 때마다 새 배열이 되어 defaultValue 를 보는 useEffect 가
// 매번 다시 돌고, 그 안의 setCountCall 이 다시 렌더를 불러 끝없이 렌더한다 (Maximum update depth exceeded)
const EMPTY_DEFAULT_VALUE = [];

const InputFiles = ({
                        defaultValue = EMPTY_DEFAULT_VALUE,
                        required = true,
                        multiple = false,
                        id = 'files',
                        onlyShow = false,
                        canRemove = true,
                        max = 10,
                        onChange,
                        onRemove,
                    }) => {
    const [files, setFiles] = useState([]);
    const [defaultFiles, setDefaultFiles] = useState(defaultValue);
    const [removeIds, setRemoveIds] = useState([]);
    const inputRef = useRef(null);
    const [countCall, setCountCall] = useState(0);
    const userChanged = useRef(false);

    // 파일 변경 시 처리
    const change = (event) => {
        const selectedFiles = Array.from(event.target.files);
        event.target.value = null;
        const newFiles = selectedFiles.map((file) => ({
            name: file.name,
            file,
            url: URL.createObjectURL(file),
        }));
        if (!multiple) {
            userChanged.current = true;
            setDefaultFiles([]);
            setFiles(newFiles);
            onChange(newFiles);
        } else {
            const updatedFiles = [...files, ...newFiles];
            setFiles(updatedFiles);
            onChange(updatedFiles);
        }
    };

    // 파일 삭제 시 처리
    const remove = (file, index, isDefault) => {
        if (isDefault && file.id) {
            const updatedDefaults = [...defaultFiles];
            updatedDefaults.splice(index, 1);
            setDefaultFiles(updatedDefaults);
            const updatedRemoveIds = [...removeIds, file.id];
            setRemoveIds(updatedRemoveIds);
            onRemove(updatedRemoveIds);
        } else {
            const updated = [...files];
            updated.splice(index, 1);
            setFiles(updated);
            onChange([...defaultFiles, ...updated]);
        }
    };

    useEffect(() => {
        if (userChanged.current) return;
        setCountCall(countCall + 1);
        if (countCall <= 2)
            setDefaultFiles([...defaultValue]);
    }, [defaultValue]);

    return (
        <div className="m-input-files type01">
            {!onlyShow && (
                <div className="m-input">
                    <input
                        type="file"
                        id={id}
                        ref={inputRef}
                        onChange={change}
                        multiple={multiple}
                        style={{ display: 'none' }}
                    />
                    <label htmlFor={id} className="m-btn">
                        <i className="xi-plus" />
                        파일 등록
                    </label>
                </div>
            )}

            {/* 파일이 없을 때 표시할 메시지 */}
            {(defaultFiles.length === 0 && files.length === 0) && (
                <p className="m-noFile">파일을 첨부해주세요.</p>
            )}

            {/* 파일 목록을 표시 */}
            {(defaultFiles.length > 0 || files.length > 0) && (
                <div className="m-files-wrap">
                    <div className="m-files">
                        {defaultFiles.map((file, index) => (
                            <div className="m-file-wrap" key={`default-${index}`}>
                                <div className="m-file">
                                    {file.url ? (
                                        <a href={file.url} download={file.file_name || file.name} target="_blank" rel="noopener noreferrer"
                                           style={{marginRight: 'auto', fontWeight: 600, fontSize: 12, color: '#454545', textDecoration: 'underline', cursor: 'pointer'}}>
                                            {file.file_name || file.name}
                                        </a>
                                    ) : (
                                        <span>{file.file_name || file.name}</span>
                                    )}
                                    {!onlyShow && canRemove && (
                                        <button
                                            className="m-btn-remove"
                                            onClick={() => remove(file, index, true)}
                                            type="button"
                                        >
                                            <i className="mdi mdi-delete" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        {files.map((file, index) => (
                            <div className="m-file-wrap" key={`uploaded-${index}`}>
                                <div className="m-file">
                                    <span>{file.name}</span>
                                    {!onlyShow && canRemove && (
                                        <button
                                            className="m-btn-remove"
                                            onClick={() => remove(file, index, false)}
                                            type="button"
                                        >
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
    );
};

export default InputFiles;
