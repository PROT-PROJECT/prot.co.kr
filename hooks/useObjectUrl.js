import {useEffect, useState} from "react";

// 고른 파일을 화면에 보여 줄 주소 (URL.createObjectURL). 파일이 바뀌거나 화면을 떠나면 그 주소를 놓는다
// 주소는 그린 뒤에 만들어서 처음 그릴 때는 null 이다
export default function useObjectUrl(file) {
    const [objectUrl, setObjectUrl] = useState(null);

    useEffect(() => {
        const url = URL.createObjectURL(file);
        setObjectUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    return objectUrl;
}
