export interface GenerateSummaryBody {
  experienceLevel: string;
  jobTitle: string;
  skills: string[];
}

export interface GenerateSkillsBody {
  experienceLevel: string;
  jobTitle: string;
}

export interface GenerateProjectDescriptionBody {
  experienceLevel: string;
  jobTitle: string;
  techStack: string[];
  projectFeatures: string;
}

export interface GenerateWorkExperienceDescriptionBody {
  jobRole: string;
  experienceLevel: string;
  techStack: string[];
  responsibilities: string;
}

export interface GenerateContentBody{
    content:string
}

export interface GenerateAtsScoreBody{
    resumeText:string
}