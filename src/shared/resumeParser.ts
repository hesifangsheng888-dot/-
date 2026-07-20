import type { AdditionalInfo, BasicInfo, Degree, Education, Experience, Gender, JobObjective, ResumeProfile } from "./types";

export interface ParsedResume {
  basic: Partial<BasicInfo>;
  objective: Partial<JobObjective>;
  education?: Partial<Omit<Education, "id">>;
  experience?: Partial<Omit<Experience, "id">>;
  additional: Partial<AdditionalInfo>;
  recognized: { label: string; value: string }[];
  warnings: string[];
}

const normalizeMonth = (year: string, month = "01") => `${year}-${month.padStart(2, "0")}`;
const cleanValue = (value: string) => value.replace(/^[\s:：|｜,，;；-]+|[\s|｜,，;；]+$/g, "").trim();
const linesOf = (text: string) => text.replace(/\r/g, "\n").split(/\n+/).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);
const withoutTimeline = (value: string) => value
  .replace(/\b(?:19|20)\d{2}[年.\/-]?(?:0?[1-9]|1[0-2])?(?:[月.]?)\b/g, " ")
  .replace(/(?:至今|现在|Present|[-–—~至])+/gi, " ")
  .replace(/\s+/g, " ")
  .trim();

function labeled(text: string, labels: string[], maxLength = 80): string | undefined {
  const names = labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const match = text.match(new RegExp(`(?:${names})\\s*[:：]?\\s*([^\\n|｜]{1,${maxLength}})`, "i"));
  return match ? cleanValue(match[1]) : undefined;
}

function firstMonth(value?: string): string | undefined {
  if (!value) return undefined;
  const match = value.match(/(19\d{2}|20\d{2})[年.\/-]?(0?[1-9]|1[0-2])?/);
  return match ? normalizeMonth(match[1], match[2] || "01") : undefined;
}

function dateRange(lines: string[], anchorIndex: number) {
  const area = lines.slice(Math.max(0, anchorIndex - 2), anchorIndex + 4).join(" ");
  const matches = [...area.matchAll(/(19\d{2}|20\d{2})[年.\/-]?(0?[1-9]|1[0-2])?/g)];
  return {
    startMonth: matches[0] ? normalizeMonth(matches[0][1], matches[0][2] || "01") : undefined,
    endMonth: matches[1] ? normalizeMonth(matches[1][1], matches[1][2] || "01") : undefined
  };
}

function pickName(text: string, lines: string[]) {
  const explicit = labeled(text, ["姓名", "Name"], 12)?.split(/\s{2,}|[，,]/)[0];
  if (explicit && /^[\p{Script=Han}·•A-Za-z\s]{2,20}$/u.test(explicit)) return explicit;
  return lines.slice(0, 8).find((line) => /^[\p{Script=Han}·•]{2,6}$/u.test(line) && !/简历|求职|应聘|个人/.test(line));
}

function sectionText(lines: string[], headings: RegExp, maxLines = 8) {
  const index = lines.findIndex((line) => headings.test(line));
  if (index < 0) return undefined;
  const collected: string[] = [];
  for (const line of lines.slice(index + 1, index + 1 + maxLines)) {
    if (/^(教育经历|工作经历|实习经历|项目经历|专业技能|技能特长|自我评价|荣誉奖项|校园经历|个人信息)$/.test(line)) break;
    collected.push(line);
  }
  return collected.join("；");
}

export function parseResumeText(input: string): ParsedResume {
  const text = input.replace(/\u0000/g, "").trim();
  const lines = linesOf(text);
  const basic: Partial<BasicInfo> = {};
  const additional: Partial<AdditionalInfo> = {};
  const objective: Partial<JobObjective> = {};
  const warnings: string[] = [];

  basic.name = pickName(text, lines);
  const compactPhone = text.match(/(?:\+?86[-\s]?)?(1[3-9](?:[-\s]?\d){9})/);
  if (compactPhone) basic.phone = compactPhone[1].replace(/[-\s]/g, "");
  basic.email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  basic.idNumber = text.match(/\b\d{17}[\dXx]\b/)?.[0]?.toUpperCase();
  basic.wechat = labeled(text, ["微信号", "微信", "Wechat", "Weixin"], 40)?.split(/\s/)[0];
  const gender = labeled(text, ["性别", "Gender"], 6) ?? lines.find((line) => /^(男|女|其他)$/.test(line));
  if (gender) basic.gender = (gender.match(/男|女|其他/)?.[0] ?? "") as Gender;
  basic.politicalStatus = labeled(text, ["政治面貌", "政治身份"], 16)?.split(/\s/)[0];
  basic.birthDate = firstMonth(labeled(text, ["出生年月", "出生日期", "生日", "Birth"], 30));

  const urls = [...text.matchAll(/https?:\/\/[^\s|｜，,]+/gi)].map((match) => match[0].replace(/[).）]+$/, ""));
  additional.github = urls.find((url) => /github\.com/i.test(url));
  additional.website = urls.find((url) => !/github\.com/i.test(url));
  objective.expectedSalary = labeled(text, ["期望薪资", "期望薪水", "薪资要求"], 30);
  objective.earliestStartDate = firstMonth(labeled(text, ["最早到岗时间", "到岗时间", "可入职时间"], 30));
  additional.skills = sectionText(lines, /^(专业技能|技能特长|技术栈|技能关键词|Skills?)$/i, 6) ?? labeled(text, ["专业技能", "技能特长", "技术栈"], 160);

  const schoolIndex = lines.findIndex((line) => /大学|学院|学校|研究院/.test(line) && !/教育经历/.test(line));
  let education: ParsedResume["education"];
  if (schoolIndex >= 0) {
    const line = lines[schoolIndex];
    const schoolLine = withoutTimeline(line);
    const school = labeled(schoolLine, ["毕业院校", "就读学校", "学校名称", "学校", "院校"], 50) ?? schoolLine.match(/[\p{Script=Han}A-Za-z0-9·•（）()\s]{2,40}(?:大学|学院|学校|研究院)/u)?.[0];
    const degree = (lines.slice(Math.max(0, schoolIndex - 2), schoolIndex + 3).join(" ").match(/博士|硕士|本科|大专/)?.[0] ?? "") as Degree;
    const major = labeled(lines.slice(schoolIndex, schoolIndex + 4).join("\n"), ["专业名称", "所学专业", "专业", "Major"], 40)?.split(/\s+(?:学历|学位|GPA|绩点|成绩)\s*[:：]|[|｜]/i)[0];
    education = { school: school ? cleanValue(school) : undefined, degree, major, ...dateRange(lines, schoolIndex) };
  }

  const companyIndex = lines.findIndex((line) => /(?:公司|集团|事务所|银行|研究所|工作室)/.test(line) && !/公司名称/.test(line));
  let experience: ParsedResume["experience"];
  if (companyIndex >= 0) {
    const line = lines[companyIndex];
    const companyLine = withoutTimeline(line);
    const company = labeled(companyLine, ["公司名称", "工作单位", "实习单位", "公司"], 60) ?? companyLine.match(/[\p{Script=Han}A-Za-z0-9·•（）()\s]{2,50}(?:公司|集团|事务所|银行|研究所|工作室)/u)?.[0];
    const nearby = lines.slice(companyIndex, companyIndex + 5).join("\n");
    const title = labeled(nearby, ["职位名称", "职位", "岗位", "职务", "Position"], 40)?.split(/\s{2,}|[|｜]/)[0];
    const description = sectionText(lines.slice(companyIndex), /^(工作内容|工作职责|岗位职责|实习内容)[:：]?$/i, 8);
    experience = { company: company ? cleanValue(company) : undefined, title, description, ...dateRange(lines, companyIndex) };
  }

  const recognized: { label: string; value: string }[] = [];
  const add = (label: string, value?: string) => { if (value?.trim()) recognized.push({ label, value: value.trim() }); };
  add("姓名", basic.name); add("手机号码", basic.phone); add("电子邮箱", basic.email); add("身份证号", basic.idNumber);
  add("微信号", basic.wechat); add("性别", basic.gender); add("政治面貌", basic.politicalStatus); add("出生年月", basic.birthDate);
  add("学校", education?.school); add("学历", education?.degree); add("专业", education?.major); add("公司", experience?.company); add("职位", experience?.title);
  add("GitHub", additional.github); add("个人网站", additional.website); add("技能", additional.skills); add("期望薪资", objective.expectedSalary);
  if (!text) warnings.push("附件中没有可读取的文本。");
  if (recognized.length < 3) warnings.push("自动识别到的字段较少，请核对附件是否为扫描图片，或手动补充档案。");
  return { basic, objective, education, experience, additional, recognized, warnings };
}

export function mergeParsedResume(current: ResumeProfile, parsed: ParsedResume): ResumeProfile {
  const fillMissing = <T extends object>(existing: T, incoming: Partial<T>): T => {
    const next = { ...existing };
    for (const [key, value] of Object.entries(incoming)) {
      if (typeof value === "string" && value.trim() && !String(next[key as keyof T] ?? "").trim()) Object.assign(next, { [key]: value });
    }
    return next;
  };
  const education: Education[] = parsed.education && Object.values(parsed.education).some(Boolean)
    ? current.education.some((item) => item.school && item.school === parsed.education?.school) ? current.education : [...current.education, { id: crypto.randomUUID(), school: "", schoolType: "", college: "", degree: "" as Degree, major: "", startMonth: "", endMonth: "", score: "", gpa: "", majorRank: "", fullTime: "", description: "", ...parsed.education }]
    : current.education;
  const experience = parsed.experience && Object.values(parsed.experience).some(Boolean)
    ? current.experience.some((item) => item.company && item.company === parsed.experience?.company) ? current.experience : [...current.experience, { id: crypto.randomUUID(), company: "", industry: "", department: "", title: "", location: "", startMonth: "", endMonth: "", description: "", achievements: "", departureReason: "", ...parsed.experience }]
    : current.experience;
  return { ...current, basic: fillMissing(current.basic, parsed.basic), objective: fillMissing(current.objective, parsed.objective), additional: fillMissing(current.additional, parsed.additional), education, experience, updatedAt: new Date().toISOString() };
}
