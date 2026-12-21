'use client';

import GymChangeSheet from "@/components/user/GymChangeSheet";
import useGrantedDeviceLocation from "@/hooks/useGrantedDeviceLocation";
import useInquiryCentersQuery from "@/hooks/useInquiryCentersQuery";
import useSelectCenterMutation from "@/hooks/useSelectCenterMutation";

export default function MypageGymChangeSheet({isOpen, onClose, currentCenterId}) {
    const location = useGrantedDeviceLocation(isOpen);
    const {data: centers, isError} = useInquiryCentersQuery(location, {enabled: isOpen});
    const selectMutation = useSelectCenterMutation(onClose);

    const selectCenter = (centerId) => {
        if (centerId === currentCenterId) {
            onClose();
            return;
        }

        selectMutation.mutate({center_id: centerId});
    };

    return (
        <GymChangeSheet
            isOpen={isOpen}
            onClose={onClose}
            centers={centers}
            isCentersError={isError}
            selectedCenterId={currentCenterId}
            onSelect={selectCenter}
            isSelectPending={selectMutation.isPending}
            findOtherHref="/mypage/center"
        />
    );
}
