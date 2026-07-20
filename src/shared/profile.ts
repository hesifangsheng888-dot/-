import type {
  Award, CampusExperience, Certificate, CustomQuestion, Education, Experience, FamilyMember,
  Internship, LanguageAbility, ProfileFieldOption, ProjectExperience, Publication, ResumeProfile,
  TrainingExperience
} from "./types";

const makeId = () => crypto.randomUUID();

export const createEmptyProfile = (): ResumeProfile => ({
  schemaVersion: 2,
  basic: {
    name: "", gender: "", phone: "", email: "", idType: "身份证", idNumber: "", wechat: "",
    politicalStatus: "", birthDate: "", nationality: "中国", ethnicity: "", maritalStatus: "",
    nativePlace: "", hukouLocation: "", currentCity: "", currentAddress: "", postalCode: "",
    emergencyContactName: "", emergencyContactRelation: "", emergencyContactPhone: "", height: "", weight: ""
  },
  objective: {
    desiredPosition: "", jobType: "", desiredLocations: "", expectedSalary: "", currentSalary: "",
    earliestStartDate: "", sourceChannel: "", willingToRelocate: ""
  },
  education: [], experience: [], internships: [], projects: [], campusExperiences: [], awards: [],
  certificates: [], languages: [], training: [], family: [], publications: [], customQuestions: [],
  additional: { website: "", github: "", skills: "", selfEvaluation: "", portfolio: "", relativesDeclaration: "" },
  updatedAt: new Date().toISOString()
});

export const createEducation = (): Education => ({ id: makeId(), school: "", schoolType: "", college: "", degree: "", major: "", startMonth: "", endMonth: "", score: "", gpa: "", majorRank: "", fullTime: "", description: "" });
export const createExperience = (): Experience => ({ id: makeId(), company: "", industry: "", department: "", title: "", location: "", startMonth: "", endMonth: "", description: "", achievements: "", departureReason: "" });
export const createInternship = (): Internship => ({ ...createExperience(), referee: "" });
export const createProject = (): ProjectExperience => ({ id: makeId(), name: "", role: "", startMonth: "", endMonth: "", description: "", responsibilities: "", achievements: "", projectUrl: "" });
export const createCampusExperience = (): CampusExperience => ({ id: makeId(), organization: "", role: "", startMonth: "", endMonth: "", description: "" });
export const createAward = (): Award => ({ id: makeId(), name: "", level: "", date: "", issuer: "", description: "" });
export const createCertificate = (): Certificate => ({ id: makeId(), name: "", level: "", date: "", score: "", certificateNumber: "" });
export const createLanguage = (): LanguageAbility => ({ id: makeId(), language: "", level: "", certificate: "", score: "", listeningSpeaking: "", readingWriting: "" });
export const createTraining = (): TrainingExperience => ({ id: makeId(), institution: "", course: "", startMonth: "", endMonth: "", description: "" });
export const createFamilyMember = (): FamilyMember => ({ id: makeId(), name: "", relation: "", employer: "", title: "", phone: "" });
export const createPublication = (): Publication => ({ id: makeId(), title: "", type: "", date: "", publisher: "", url: "", description: "" });
export const createCustomQuestion = (): CustomQuestion => ({ id: makeId(), question: "", answer: "" });

export function normalizeProfile(raw?: Partial<ResumeProfile> & Record<string, unknown>): ResumeProfile {
  const empty = createEmptyProfile();
  if (!raw) return empty;
  const legacyBasic = (raw.basic ?? {}) as Record<string, string>;
  const legacyAdditional = (raw.additional ?? {}) as Record<string, string>;
  const normalizeRows = <T extends { id: string }>(rows: unknown, factory: () => T): T[] =>
    Array.isArray(rows) ? rows.map((row) => ({ ...factory(), ...(row as object), id: (row as { id?: string }).id || makeId() })) : [];
  return {
    ...empty,
    ...raw,
    schemaVersion: 2,
    basic: { ...empty.basic, ...legacyBasic, birthDate: legacyBasic.birthDate || legacyBasic.birthMonth || "" },
    objective: { ...empty.objective, ...((raw.objective ?? {}) as object), expectedSalary: (raw.objective as { expectedSalary?: string } | undefined)?.expectedSalary || legacyAdditional.expectedSalary || "", earliestStartDate: (raw.objective as { earliestStartDate?: string } | undefined)?.earliestStartDate || legacyAdditional.earliestStartDate || "" },
    additional: { ...empty.additional, ...legacyAdditional },
    education: normalizeRows(raw.education, createEducation),
    experience: normalizeRows(raw.experience, createExperience),
    internships: normalizeRows(raw.internships, createInternship),
    projects: normalizeRows(raw.projects, createProject),
    campusExperiences: normalizeRows(raw.campusExperiences, createCampusExperience),
    awards: normalizeRows(raw.awards, createAward),
    certificates: normalizeRows(raw.certificates, createCertificate),
    languages: normalizeRows(raw.languages, createLanguage),
    training: normalizeRows(raw.training, createTraining),
    family: normalizeRows(raw.family, createFamilyMember),
    publications: normalizeRows(raw.publications, createPublication),
    customQuestions: normalizeRows(raw.customQuestions, createCustomQuestion)
  };
}

export function getProfileFieldOptions(profile: ResumeProfile): ProfileFieldOption[] {
  const fields: ProfileFieldOption[] = [];
  const add = (key: string, label: string, value: string) => fields.push({ key, label, value });
  const basicLabels: Record<string, string> = {
    name: "姓名", gender: "性别", phone: "手机号码", email: "电子邮箱", idType: "证件类型", idNumber: "证件号码",
    wechat: "微信号", politicalStatus: "政治面貌", birthDate: "出生日期", nationality: "国籍", ethnicity: "民族",
    maritalStatus: "婚姻状况", nativePlace: "籍贯", hukouLocation: "户口所在地", currentCity: "现居城市",
    currentAddress: "详细地址", postalCode: "邮编", emergencyContactName: "紧急联系人", emergencyContactRelation: "紧急联系人关系",
    emergencyContactPhone: "紧急联系人电话", height: "身高", weight: "体重"
  };
  Object.entries(profile.basic).forEach(([key, value]) => add(`basic.${key}`, basicLabels[key] ?? key, value));
  const objectiveLabels: Record<string, string> = { desiredPosition: "期望职位", jobType: "求职类型", desiredLocations: "期望工作地点", expectedSalary: "期望薪资", currentSalary: "当前薪资", earliestStartDate: "最早到岗时间", sourceChannel: "信息来源", willingToRelocate: "是否接受调剂" };
  Object.entries(profile.objective).forEach(([key, value]) => add(`objective.${key}`, objectiveLabels[key] ?? key, value));
  const addRows = (prefix: string, rows: Array<Record<string, string>>, labels: Record<string, string>) => rows.forEach((row, index) => Object.entries(row).forEach(([key, value]) => { if (key !== "id") add(`${prefix}.${index}.${key}`, `${labels._name ?? prefix} ${index + 1} · ${labels[key] ?? key}`, value); }));
  addRows("education", profile.education as unknown as Array<Record<string, string>>, { _name: "教育", school: "学校", schoolType: "院校类型", college: "学院", degree: "学历", major: "专业", startMonth: "开始时间", endMonth: "结束时间", score: "成绩", gpa: "GPA", majorRank: "专业排名", fullTime: "培养方式", description: "教育描述" });
  addRows("experience", profile.experience as unknown as Array<Record<string, string>>, { _name: "工作", company: "公司", industry: "行业", department: "部门", title: "职位", location: "地点", startMonth: "开始时间", endMonth: "结束时间", description: "工作内容", achievements: "工作业绩", departureReason: "离职原因" });
  addRows("internships", profile.internships as unknown as Array<Record<string, string>>, { _name: "实习", company: "公司", industry: "行业", department: "部门", title: "职位", location: "地点", startMonth: "开始时间", endMonth: "结束时间", description: "实习内容", achievements: "成果", departureReason: "离职原因", referee: "证明人" });
  addRows("projects", profile.projects as unknown as Array<Record<string, string>>, { _name: "项目", name: "项目名称", role: "角色", startMonth: "开始时间", endMonth: "结束时间", description: "项目描述", responsibilities: "职责", achievements: "成果", projectUrl: "项目链接" });
  addRows("campusExperiences", profile.campusExperiences as unknown as Array<Record<string, string>>, { _name: "校园经历", organization: "组织", role: "职务", startMonth: "开始时间", endMonth: "结束时间", description: "经历描述" });
  addRows("awards", profile.awards as unknown as Array<Record<string, string>>, { _name: "获奖", name: "奖项名称", level: "奖项级别", date: "获奖时间", issuer: "颁发机构", description: "奖项描述" });
  addRows("certificates", profile.certificates as unknown as Array<Record<string, string>>, { _name: "证书", name: "证书名称", level: "等级", date: "取得时间", score: "成绩", certificateNumber: "证书编号" });
  addRows("languages", profile.languages as unknown as Array<Record<string, string>>, { _name: "语言", language: "语种", level: "熟练程度", certificate: "考试", score: "成绩", listeningSpeaking: "听说能力", readingWriting: "读写能力" });
  addRows("training", profile.training as unknown as Array<Record<string, string>>, { _name: "培训", institution: "培训机构", course: "课程", startMonth: "开始时间", endMonth: "结束时间", description: "培训内容" });
  addRows("family", profile.family as unknown as Array<Record<string, string>>, { _name: "家庭成员", name: "姓名", relation: "关系", employer: "工作单位", title: "职务", phone: "电话" });
  addRows("publications", profile.publications as unknown as Array<Record<string, string>>, { _name: "作品/论文", title: "名称", type: "类型", date: "时间", publisher: "发布方", url: "链接", description: "描述" });
  profile.customQuestions.forEach((row, index) => add(`customQuestions.${index}.answer`, `预设问答 ${index + 1} · ${row.question || "答案"}`, row.answer));
  const additionalLabels: Record<string, string> = { website: "个人网站", github: "GitHub", skills: "专业技能", selfEvaluation: "自我评价", portfolio: "作品集", relativesDeclaration: "亲属/回避关系声明" };
  Object.entries(profile.additional).forEach(([key, value]) => add(`additional.${key}`, additionalLabels[key] ?? key, value));
  return fields.filter((field) => field.value.trim());
}
