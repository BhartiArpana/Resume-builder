import { Types } from "mongoose";

export interface IpersonalInfo{
    fullname:string;
    email:string;
    mobile:string;
    location:string;
    github:string;
    linkedin:string;
    porfolio:string;
}

export interface IWorkExperience{
    company:string;
    description:string;
    startDate:string;
    endDate:string;
    position:string;
    techStack:string
}

export interface IProject{
    title:string;
    description:string;
    liveUrl:string;
    githubUrl:string,
    techStack:string[];
    projectFeatures:string
}

export interface IEducation{
    institute:string;
    degree:string,
    startDate:string,
    endDate:string,

}

export interface IResume{
    _id:string;
    user_Id:Types.ObjectId;
    // title:string;
    summary:string;
    personalInfo:IpersonalInfo;
    workExperience?:IWorkExperience[];
    projects:IProject[];
    education:IEducation[];
    certifications?:string[];
    skills:string[];
    createdAt:Date;
    updateAt:Date;
    languages?:string[];
    achievements?:string[];
}

