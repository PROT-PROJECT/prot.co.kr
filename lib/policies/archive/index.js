import userTerms from "./USER_TERMS";
import userLocation from "./USER_LOCATION";
import userMarketing from "./USER_MARKETING";
import userCenter from "./USER_CENTER";
import trainerTerms from "./TRAINER_TERMS";
import trainerProfile from "./TRAINER_PROFILE";
import trainerLocation from "./TRAINER_LOCATION";
import trainerMarketing from "./TRAINER_MARKETING";

// 지난 버전의 원문. 본문을 바꾸면서 버전을 올릴 때는 여기에 그때까지의 글을 남기고 versions.js 에도 적는다
const archive = {
    '2027-01-01': {
        user: {USER_TERMS: userTerms, LOCATION_TERMS: userLocation, MARKETING: userMarketing, CENTER_THIRD_PARTY: userCenter},
        trainer: {TRAINER_TERMS: trainerTerms, TRAINER_PROFILE: trainerProfile, LOCATION_TERMS: trainerLocation, MARKETING: trainerMarketing},
    },
};

export default archive;
