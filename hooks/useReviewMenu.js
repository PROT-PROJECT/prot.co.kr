import {useState} from "react";

export default function useReviewMenu() {
    const [menuReview, setMenuReview] = useState(null);
    const [menuSheet, setMenuSheet] = useState(null);

    const openReviewMenu = (review) => {
        setMenuReview(review);
        setMenuSheet('menu');
    };

    return {menuReview, menuSheet, setMenuSheet, openReviewMenu};
}
