import {useEffect, useState} from "react";

export default function useObjectUrl(file) {
    const [objectUrl, setObjectUrl] = useState(null);

    useEffect(() => {
        const url = URL.createObjectURL(file);
        setObjectUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    return objectUrl;
}
