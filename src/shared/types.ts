export type Gender = "" | "男" | "女" | "其他";
export type Degree = "" | "大专" | "本科" | "硕士" | "博士";

export interface BasicInfo {
  name: string;
  gender: Gender;
  phone: string;
  email: string;
  idType: string;
  idNumber: string;
  wechat: string;
  politicalStatus: string;
  birthDate: string;
  nationality: string;
  ethnicity: string;
  maritalStatus: string;
  nativePlace: string;
  hukouLocation: string;
  currentCity: string;
  currentAddress: string;
  postalCode: string;
  emergencyContactName: string;
  emergencyContactRelation: string;
  emergencyContactPhone: string;
  height: string;
  weight: string;
}

export interface JobObjective {
  desiredPosition: string;
  jobType: string;
  desiredLocations: string;
  expectedSalary: string;
  currentSalary: string;
  earliestStartDate: string;
  sourceChannel: string;
  willingToRelocate: string;
}

export interface Education {
  id: string;
  school: string;
  schoolType: string;
  college: string;
  degree: Degree;
  major: string;
  startMonth: string;
  endMonth: string;
  score: string;
  gpa: string;
  majorRank: string;
  fullTime: string;
  description: string;
}

export interface Experience {
  id: string;
  company: string;
  industry: string;
  department: string;
  title: string;
  location: string;
  startMonth: string;
  endMonth: string;
  description: string;
  achievements: string;
  departureReason: string;
}

export interface Internship extends Experience {
  referee: string;
}

export interface ProjectExperience {
  id: string;
  name: string;
  role: string;
  startMonth: string;
  endMonth: string;
  description: string;
  responsibilities: string;
  achievements: string;
  projectUrl: string;
}

export interface CampusExperience {
  id: string;
  organization: string;
  role: string;
  startMonth: string;
  endMonth: string;
  description: string;
}

export interface Award {
  id: string;
  name: string;
  level: string;
  date: string;
  issuer: string;
  description: string;
}

export interface Certificate {
  id: string;
  name: string;
  level: string;
  date: string;
  score: string;
  certificateNumber: string;
}

export interface LanguageAbility {
  id: string;
  language: string;
  level: string;
  certificate: string;
  score: string;
  listeningSpeaking: string;
  readingWriting: string;
}

export interface TrainingExperience {
  id: string;
  institution: string;
  course: string;
  startMonth: string;
  endMonth: string;
  description: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  employer: string;
  title: string;
  phone: string;
}

export interface Publication {
  id: string;
  title: string;
  type: string;
  date: string;
  publisher: string;
  url: string;
  description: string;
}

export interface CustomQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface AdditionalInfo {
  website: string;
  github: string;
  skills: string;
  selfEvaluation: string;
  portfolio: string;
  relativesDeclaration: string;
}

export interface ResumeProfile {
  schemaVersion: 2;
  basic: BasicInfo;
  objective: JobObjective;
  education: Education[];
  experience: Experience[];
  internships: Internship[];
  projects: ProjectExperience[];
  campusExperiences: CampusExperience[];
  awards: Award[];
  certificates: Certificate[];
  languages: LanguageAbility[];
  training: TrainingExperience[];
  family: FamilyMember[];
  publications: Publication[];
  customQuestions: CustomQuestion[];
  additional: AdditionalInfo;
  updatedAt: string;
}

export interface ResumeProfileEntry {
  id: string;
  name: string;
  profile: ResumeProfile;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeProfileLibrary {
  schemaVersion: 1;
  activeProfileId: string;
  profiles: ResumeProfileEntry[];
}

export interface ProfileFieldOption {
  key: string;
  label: string;
  value: string;
}

export interface ScanMatch {
  elementId: string;
  fingerprint: string;
  label: string;
  source: string;
  tag: string;
  inputType: string;
  fieldKey?: string;
  value?: string;
  confidence: number;
}

export interface MatchCorrection {
  fieldKey: string;
  updatedAt: string;
}

export type SiteCorrections = Record<string, Record<string, MatchCorrection>>;
