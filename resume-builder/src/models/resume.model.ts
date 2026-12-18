import { IResume } from "@/types/resume.types";
import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema<IResume>({
      user_Id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
      },
      // title:{
      //   type:String,
      //   default:''
      // },
      summary:{
        type:String,
        default:''
      },
      personalInfo:{
        type:{
            fullname:String,
            email:String,
            mobile:String,
            github:String,
            linkedin:String,
            location:String,
            porfolio:String
        },
        default:{}
      },
      workExperience:{
        type:[
            {
                company:String,
                description:String,
                startDate:String,
                endDate:String,
                position:String,
                techStack: String
            }
        ],default:[]
      },
      projects:{
        type:[
            {
                title:String,
                description:String,
                githubUrl:String,
                liveUrl:String,
                techStack:[String]
            }
        ],
        default:[]
      },
      education:{
        type:[
            {
                institute:String,
                degree:String,
                startDate:String,
                endDate:String
            },
        ],
        default:[]
      },
      certifications:{
        type:[String],
        default:[]
      },
      skills:{
        type:[String],
        default:[]
      },
      achievements:{
        type:[String],
        default:[]
      },
      languages:{
        type:[String],
        default:[]
      }
     

},{timestamps:true})

const ResumeModel =
  mongoose.models.Resume ||
  mongoose.model<IResume>("Resume", resumeSchema);
export default ResumeModel