import { useEffect, useState } from "react";
import {
  createAward, createCampusExperience, createCertificate, createCustomQuestion, createEducation, createEmptyProfile,
  createExperience, createFamilyMember, createInternship, createLanguage, createProject, createPublication, createTraining
} from "../shared/profile";
import { mergeParsedResume, parseResumeText, type ParsedResume } from "../shared/resumeParser";
import { createProfileEntry, loadProfileLibrary, saveProfileLibrary } from "../shared/storage";
import type { AdditionalInfo, BasicInfo, JobObjective, ResumeProfile, ResumeProfileLibrary } from "../shared/types";
import { readResumeFile } from "./resumeFileReader";

type FieldDef = { key: string; label: string; type?: string; wide?: boolean; textarea?: boolean; options?: string[]; placeholder?: string };
type CollectionKey = "education" | "experience" | "internships" | "projects" | "campusExperiences" | "awards" | "certificates" | "languages" | "training" | "family" | "publications" | "customQuestions";
type RecordItem = { id: string };

const coreBasicFields: FieldDef[] = [
  { key: "name", label: "姓名" }, { key: "gender", label: "性别", options: ["男", "女", "其他"] },
  { key: "birthDate", label: "出生日期", type: "date" }, { key: "phone", label: "手机号码", type: "tel" },
  { key: "email", label: "电子邮箱", type: "email" }, { key: "wechat", label: "微信号" },
  { key: "currentCity", label: "现居城市" }, { key: "currentAddress", label: "现居详细地址", wide: true }
];
const identityFields: FieldDef[] = [
  { key: "idType", label: "证件类型", options: ["身份证", "护照", "港澳居民来往内地通行证", "台湾居民来往大陆通行证", "其他"] },
  { key: "idNumber", label: "证件号码" }, { key: "nationality", label: "国籍" }, { key: "ethnicity", label: "民族" },
  { key: "politicalStatus", label: "政治面貌" }, { key: "maritalStatus", label: "婚姻状况", options: ["未婚", "已婚", "离异", "其他"] },
  { key: "nativePlace", label: "籍贯" }, { key: "hukouLocation", label: "户口所在地" }, { key: "postalCode", label: "邮政编码" },
  { key: "height", label: "身高（cm）", type: "number" }, { key: "weight", label: "体重（kg）", type: "number" },
  { key: "emergencyContactName", label: "紧急联系人姓名" }, { key: "emergencyContactRelation", label: "与紧急联系人关系" },
  { key: "emergencyContactPhone", label: "紧急联系人电话", type: "tel" }
];
const objectiveFields: FieldDef[] = [
  { key: "desiredPosition", label: "期望职位" }, { key: "jobType", label: "求职类型", options: ["校园招聘", "社会招聘", "实习", "兼职"] },
  { key: "desiredLocations", label: "期望工作地点" }, { key: "expectedSalary", label: "期望薪资" },
  { key: "currentSalary", label: "当前薪资（社招可选）" }, { key: "earliestStartDate", label: "最早到岗日期", type: "date" },
  { key: "sourceChannel", label: "获知招聘信息渠道" }, { key: "willingToRelocate", label: "是否接受岗位/地点调剂", options: ["是", "否", "视情况而定"] }
];

const educationFields: FieldDef[] = [
  { key: "school", label: "学校名称" }, { key: "schoolType", label: "院校类型", options: ["双一流", "985", "211", "普通本科", "海外院校", "高职高专", "其他"] },
  { key: "college", label: "学院/院系" }, { key: "major", label: "专业" }, { key: "degree", label: "学历", options: ["大专", "本科", "硕士", "博士"] },
  { key: "fullTime", label: "培养方式", options: ["全日制", "非全日制", "其他"] }, { key: "startMonth", label: "入学时间", type: "month" },
  { key: "endMonth", label: "毕业时间", type: "month" }, { key: "gpa", label: "GPA" }, { key: "score", label: "平均成绩" },
  { key: "majorRank", label: "专业排名", placeholder: "例如 5/120 或前 10%" }, { key: "description", label: "主修课程/教育描述", textarea: true, wide: true }
];
const workFields: FieldDef[] = [
  { key: "company", label: "公司名称" }, { key: "industry", label: "所属行业" }, { key: "department", label: "部门" }, { key: "title", label: "职位名称" },
  { key: "location", label: "工作地点" }, { key: "startMonth", label: "开始时间", type: "month" }, { key: "endMonth", label: "结束时间", type: "month" },
  { key: "description", label: "工作内容/职责", textarea: true, wide: true }, { key: "achievements", label: "工作业绩", textarea: true, wide: true },
  { key: "departureReason", label: "离职原因", wide: true }
];
const internshipFields: FieldDef[] = [...workFields, { key: "referee", label: "证明人" }];
const projectFields: FieldDef[] = [
  { key: "name", label: "项目名称" }, { key: "role", label: "担任角色" }, { key: "startMonth", label: "开始时间", type: "month" }, { key: "endMonth", label: "结束时间", type: "month" },
  { key: "projectUrl", label: "项目链接", type: "url", wide: true }, { key: "description", label: "项目描述", textarea: true, wide: true },
  { key: "responsibilities", label: "个人职责", textarea: true, wide: true }, { key: "achievements", label: "项目成果", textarea: true, wide: true }
];

const optionalSections: { key: CollectionKey; title: string; description: string; fields: FieldDef[]; create: () => RecordItem; addLabel: string; sensitive?: boolean }[] = [
  { key: "campusExperiences", title: "校园实践 / 学生干部", description: "对应北森 schoolCadre、teamManager 等模块。", create: createCampusExperience as () => RecordItem, addLabel: "添加校园经历", fields: [{ key: "organization", label: "组织/社团" }, { key: "role", label: "职务" }, { key: "startMonth", label: "开始时间", type: "month" }, { key: "endMonth", label: "结束时间", type: "month" }, { key: "description", label: "职责与成果", textarea: true, wide: true }] },
  { key: "awards", title: "获奖经历", description: "奖学金、竞赛、荣誉称号等。", create: createAward as () => RecordItem, addLabel: "添加奖项", fields: [{ key: "name", label: "奖项名称" }, { key: "level", label: "奖项级别" }, { key: "date", label: "获奖时间", type: "month" }, { key: "issuer", label: "颁发机构" }, { key: "description", label: "奖项描述", textarea: true, wide: true }] },
  { key: "certificates", title: "证书", description: "职业资格、计算机、财会及其他证书。", create: createCertificate as () => RecordItem, addLabel: "添加证书", fields: [{ key: "name", label: "证书名称" }, { key: "level", label: "等级" }, { key: "date", label: "取得时间", type: "month" }, { key: "score", label: "成绩" }, { key: "certificateNumber", label: "证书编号", wide: true }] },
  { key: "languages", title: "语言能力", description: "英语、日语等语言及考试成绩。", create: createLanguage as () => RecordItem, addLabel: "添加语言", fields: [{ key: "language", label: "语种" }, { key: "level", label: "熟练程度" }, { key: "certificate", label: "考试/证书" }, { key: "score", label: "成绩" }, { key: "listeningSpeaking", label: "听说能力" }, { key: "readingWriting", label: "读写能力" }] },
  { key: "training", title: "培训经历", description: "校外培训、企业培训或专项课程。", create: createTraining as () => RecordItem, addLabel: "添加培训", fields: [{ key: "institution", label: "培训机构" }, { key: "course", label: "课程名称" }, { key: "startMonth", label: "开始时间", type: "month" }, { key: "endMonth", label: "结束时间", type: "month" }, { key: "description", label: "培训内容", textarea: true, wide: true }] },
  { key: "publications", title: "作品 / 论文 / 专利", description: "对应北森 writings，并拓展作品集与专利。", create: createPublication as () => RecordItem, addLabel: "添加作品", fields: [{ key: "title", label: "名称" }, { key: "type", label: "类型", options: ["作品", "论文", "专利", "出版物", "其他"] }, { key: "date", label: "时间", type: "month" }, { key: "publisher", label: "发布方/期刊" }, { key: "url", label: "链接", type: "url", wide: true }, { key: "description", label: "描述", textarea: true, wide: true }] },
  { key: "family", title: "家庭成员", description: "仅部分企业要求。属于敏感信息，请按具体职位需要保存。", create: createFamilyMember as () => RecordItem, addLabel: "添加家庭成员", sensitive: true, fields: [{ key: "name", label: "姓名" }, { key: "relation", label: "关系" }, { key: "employer", label: "工作单位" }, { key: "title", label: "职务" }, { key: "phone", label: "联系电话", type: "tel" }] },
  { key: "customQuestions", title: "常见自定义问答", description: "保存“为什么选择我们”“优势与不足”等常见开放题答案，按题目匹配。", create: createCustomQuestion as () => RecordItem, addLabel: "添加问答", fields: [{ key: "question", label: "问题/关键词", wide: true }, { key: "answer", label: "预设答案", textarea: true, wide: true }] }
];

function FieldGrid({ values, fields, onChange }: { values: object; fields: FieldDef[]; onChange: (key: string, value: string) => void }) {
  const record = values as Record<string, string>;
  return <div className="grid">{fields.map((field) => <label key={field.key} className={field.wide ? "wide" : ""}>{field.label}
    {field.textarea ? <textarea rows={4} value={record[field.key] ?? ""} placeholder={field.placeholder} onChange={(event) => onChange(field.key, event.target.value)} />
      : field.options ? <select value={record[field.key] ?? ""} onChange={(event) => onChange(field.key, event.target.value)}><option value="">请选择</option>{field.options.map((option) => <option key={option}>{option}</option>)}</select>
        : <input type={field.type ?? "text"} value={record[field.key] ?? ""} placeholder={field.placeholder} onChange={(event) => onChange(field.key, event.target.value)} />}
  </label>)}</div>;
}

function RecordSection({ title, description, items, fields, addLabel, onAdd, onUpdate, onDelete }: { title: string; description?: string; items: RecordItem[]; fields: FieldDef[]; addLabel: string; onAdd: () => void; onUpdate: (id: string, key: string, value: string) => void; onDelete: (id: string) => void }) {
  return <section><div className="section-title"><div><h2>{title}</h2>{description && <p>{description}</p>}</div><button className="secondary" onClick={onAdd}>＋ {addLabel}</button></div>
    {items.length === 0 && <p className="empty">尚未添加{title}。</p>}
    {items.map((item, index) => <article className="card" key={item.id}><div className="card-title"><h3>{title} {index + 1}</h3><button className="text-danger" onClick={() => onDelete(item.id)}>删除</button></div><FieldGrid values={item} fields={fields} onChange={(key, value) => onUpdate(item.id, key, value)} /></article>)}
  </section>;
}

export function OptionsApp() {
  const [profile, setProfile] = useState<ResumeProfile>(createEmptyProfile());
  const [library, setLibrary] = useState<ResumeProfileLibrary>();
  const [status, setStatus] = useState("正在读取本地档案…");
  const [parsedResume, setParsedResume] = useState<ParsedResume>();
  const [importing, setImporting] = useState(false);
  const [fileName, setFileName] = useState("");
  useEffect(() => { void loadProfileLibrary().then((data) => { setLibrary(data); setProfile(data.profiles.find((entry) => entry.id === data.activeProfileId)!.profile); setStatus("档案仅保存在本机"); }); }, []);

  const updateBasic = (key: string, value: string) => setProfile((p) => ({ ...p, basic: { ...p.basic, [key]: value } as BasicInfo }));
  const updateObjective = (key: string, value: string) => setProfile((p) => ({ ...p, objective: { ...p.objective, [key]: value } as JobObjective }));
  const updateAdditional = (key: string, value: string) => setProfile((p) => ({ ...p, additional: { ...p.additional, [key]: value } as AdditionalInfo }));
  const addRecord = (key: CollectionKey, item: RecordItem) => setProfile((p) => ({ ...p, [key]: [...(p[key] as unknown as RecordItem[]), item] }) as ResumeProfile);
  const updateRecord = (key: CollectionKey, id: string, field: string, value: string) => setProfile((p) => ({ ...p, [key]: (p[key] as unknown as RecordItem[]).map((item) => item.id === id ? { ...item, [field]: value } : item) }) as ResumeProfile);
  const deleteRecord = (key: CollectionKey, id: string) => setProfile((p) => ({ ...p, [key]: (p[key] as unknown as RecordItem[]).filter((item) => item.id !== id) }) as ResumeProfile);
  const withCurrentSaved = (source = library): ResumeProfileLibrary | undefined => {
    if (!source) return undefined;
    const now = new Date().toISOString();
    return { ...source, profiles: source.profiles.map((entry) => entry.id === source.activeProfileId ? { ...entry, profile: { ...profile, updatedAt: now }, updatedAt: now } : entry) };
  };
  const save = async () => { const next = withCurrentSaved(); if (!next) return; await saveProfileLibrary(next); setLibrary(next); setStatus(`已保存“${next.profiles.find((entry) => entry.id === next.activeProfileId)?.name}” · ${new Date().toLocaleTimeString("zh-CN")}`); };
  const switchProfile = async (profileId: string) => { const saved = withCurrentSaved(); if (!saved) return; const target = saved.profiles.find((entry) => entry.id === profileId); if (!target) return; const next = { ...saved, activeProfileId: profileId }; await saveProfileLibrary(next); setLibrary(next); setProfile(target.profile); setParsedResume(undefined); setStatus(`已切换到“${target.name}”`); };
  const addProfile = async () => { const name = prompt("请输入新档案名称", "新档案"); if (name === null) return; const saved = withCurrentSaved(); if (!saved) return; const entry = createProfileEntry(name); const next = { ...saved, activeProfileId: entry.id, profiles: [...saved.profiles, entry] }; await saveProfileLibrary(next); setLibrary(next); setProfile(entry.profile); setParsedResume(undefined); setStatus(`已新建“${entry.name}”`); };
  const duplicateProfile = async () => { const current = library?.profiles.find((entry) => entry.id === library.activeProfileId); if (!current) return; const name = prompt("请输入副本名称", `${current.name} - 副本`); if (name === null) return; const saved = withCurrentSaved(); if (!saved) return; const entry = createProfileEntry(name, structuredClone(profile)); const next = { ...saved, activeProfileId: entry.id, profiles: [...saved.profiles, entry] }; await saveProfileLibrary(next); setLibrary(next); setProfile(entry.profile); setParsedResume(undefined); setStatus(`已复制为“${entry.name}”`); };
  const renameProfile = async () => { const current = library?.profiles.find((entry) => entry.id === library.activeProfileId); if (!current) return; const name = prompt("请输入档案名称", current.name); if (name === null || !name.trim()) return; const saved = withCurrentSaved(); if (!saved) return; const next = { ...saved, profiles: saved.profiles.map((entry) => entry.id === saved.activeProfileId ? { ...entry, name: name.trim() } : entry) }; await saveProfileLibrary(next); setLibrary(next); setStatus(`已重命名为“${name.trim()}”`); };
  const deleteProfile = async () => { if (!library || library.profiles.length <= 1) { setStatus("至少需要保留一个档案"); return; } const current = library.profiles.find((entry) => entry.id === library.activeProfileId)!; if (!confirm(`确定删除“${current.name}”吗？此操作无法撤销。`)) return; const profiles = library.profiles.filter((entry) => entry.id !== current.id); const next = { ...library, activeProfileId: profiles[0].id, profiles }; await saveProfileLibrary(next); setLibrary(next); setProfile(profiles[0].profile); setParsedResume(undefined); setStatus(`已删除“${current.name}”`); };
  const reset = async () => { if (!confirm("确定清空当前档案内容吗？其他档案不会受影响。")) return; const empty = createEmptyProfile(); setProfile(empty); if (library) { const next = { ...library, profiles: library.profiles.map((entry) => entry.id === library.activeProfileId ? { ...entry, profile: empty, updatedAt: empty.updatedAt } : entry) }; await saveProfileLibrary(next); setLibrary(next); } setStatus("当前档案内容已清空"); };
  const importFile = async (file?: File) => { if (!file) return; if (file.size > 15 * 1024 * 1024) { setStatus("附件不能超过 15 MB"); return; } setImporting(true); setFileName(file.name); setParsedResume(undefined); setStatus("正在本地解析简历附件…"); try { const parsed = parseResumeText(await readResumeFile(file)); setParsedResume(parsed); setStatus(`已从 ${file.name} 识别 ${parsed.recognized.length} 项，请确认后应用`); } catch (error) { setStatus(error instanceof Error ? error.message : "附件解析失败"); } finally { setImporting(false); } };
  const applyParsed = async () => { if (!parsedResume || !library) return; const merged = mergeParsedResume(profile, parsedResume); const now = new Date().toISOString(); const next = { ...library, profiles: library.profiles.map((entry) => entry.id === library.activeProfileId ? { ...entry, profile: { ...merged, updatedAt: now }, updatedAt: now } : entry) }; setProfile(merged); setLibrary(next); await saveProfileLibrary(next); setStatus("识别结果已补充到当前档案并保存；已有内容未被覆盖"); setParsedResume(undefined); };

  const recordProps = (key: CollectionKey, items: unknown[], create: () => RecordItem) => ({ items: items as RecordItem[], onAdd: () => addRecord(key, create()), onUpdate: (id: string, field: string, value: string) => updateRecord(key, id, field, value), onDelete: (id: string) => deleteRecord(key, id) });
  return <main className="page">
    <header className="hero"><div className="hero-copy"><span className="eyebrow">MAOMAO RESUME ASSISTANT</span><h1>耄耄简历助手</h1><p>按不同职位维护多个简历版本，填充前可自由选择。</p></div><div className="hero-tools"><img className="maodie-mascot" src="/icons/maodie-archive.png" alt="守护简历档案的耄耄" /><div className="actions"><button className="secondary danger" onClick={() => void reset()}>清空当前档案</button><button className="primary" onClick={() => void save()}>保存当前档案</button></div></div></header>
    {library && <section className="profile-manager"><div><label>当前简历版本<select value={library.activeProfileId} onChange={(event) => void switchProfile(event.target.value)}>{library.profiles.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label><p>共 {library.profiles.length} 个本地档案；切换时会自动保存当前修改。</p></div><div className="profile-actions"><button className="secondary" onClick={() => void addProfile()}>新建</button><button className="secondary" onClick={() => void duplicateProfile()}>复制当前</button><button className="secondary" onClick={() => void renameProfile()}>重命名</button><button className="secondary danger" disabled={library.profiles.length <= 1} onClick={() => void deleteProfile()}>删除</button></div></section>}
    <nav className="module-nav"><a href="#basic">基本信息</a><a href="#objective">求职意向</a><a href="#education">教育</a><a href="#work">工作/实习</a><a href="#project">项目</a><a href="#optional">扩展模块</a></nav>
    <div className="status" role="status">{status}</div>
    <section className="import-section"><img className="import-maodie" src="/icons/maodie-scan.png" alt="扫描简历附件的耄耄" /><div className="section-title"><div><h2>从简历附件导入</h2><p>支持 PDF、DOCX、TXT 和 Markdown；文件只在本机浏览器中解析。</p></div><label className={`file-button ${importing ? "disabled" : ""}`}><input type="file" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown" disabled={importing} onChange={(event) => { void importFile(event.target.files?.[0]); event.currentTarget.value = ""; }} />{importing ? "正在解析…" : "选择简历附件"}</label></div>{parsedResume && <div className="import-preview"><div className="preview-head"><div><strong>{fileName}</strong><span>识别到 {parsedResume.recognized.length} 项</span></div><button className="primary" onClick={() => void applyParsed()}>确认并补全档案</button></div>{parsedResume.recognized.length > 0 ? <dl>{parsedResume.recognized.map((item, index) => <div key={`${item.label}-${index}`}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl> : <p className="empty">没有识别到可直接写入的字段。</p>}{parsedResume.warnings.map((warning) => <p className="warning" key={warning}>{warning}</p>)}<p className="merge-note">只补充空白字段；教育、工作经历去重后追加。</p></div>}</section>

    <section id="basic"><div className="section-title"><div><h2>个人基本信息与联系方式</h2><p>北森表单最常见的基础模块。</p></div><span className="module-tag required">核心</span></div><FieldGrid values={profile.basic as unknown as Record<string, string>} fields={coreBasicFields} onChange={updateBasic} />
      <details className="submodule"><summary>身份、户籍与紧急联系人（按企业要求选填）</summary><p className="privacy-note">包含证件、户籍和紧急联系人等敏感信息，请仅保存实际网申需要的内容。</p><FieldGrid values={profile.basic as unknown as Record<string, string>} fields={identityFields} onChange={updateBasic} /></details>
    </section>
    <section id="objective"><div className="section-title"><div><h2>求职意向</h2><p>对应北森 objective 与投递来源类字段。</p></div><span className="module-tag required">核心</span></div><FieldGrid values={profile.objective as unknown as Record<string, string>} fields={objectiveFields} onChange={updateObjective} /></section>
    <div id="education"><RecordSection title="教育经历" description="建议从最高学历开始填写。" fields={educationFields} addLabel="添加教育经历" {...recordProps("education", profile.education, createEducation as () => RecordItem)} /></div>
    <div id="work"><RecordSection title="工作经历" description="正式工作经历；应届生可留空。" fields={workFields} addLabel="添加工作经历" {...recordProps("experience", profile.experience, createExperience as () => RecordItem)} />
      <RecordSection title="实习经历" description="与正式工作分开保存，便于匹配北森 internship 模块。" fields={internshipFields} addLabel="添加实习经历" {...recordProps("internships", profile.internships, createInternship as () => RecordItem)} /></div>
    <div id="project"><RecordSection title="项目经历" description="课程、科研、产品和工程项目均可记录。" fields={projectFields} addLabel="添加项目经历" {...recordProps("projects", profile.projects, createProject as () => RecordItem)} /></div>
    <section><div className="section-title"><div><h2>专业技能与个人补充</h2><p>对应 skill、作品及自我评价等字段。</p></div><span className="module-tag">常用</span></div><FieldGrid values={profile.additional as unknown as Record<string, string>} fields={[{ key: "skills", label: "专业技能/技术栈", textarea: true, wide: true }, { key: "selfEvaluation", label: "自我评价", textarea: true, wide: true }, { key: "website", label: "个人网站", type: "url" }, { key: "github", label: "GitHub", type: "url" }, { key: "portfolio", label: "作品集链接", type: "url", wide: true }]} onChange={updateAdditional} /></section>

    <div id="optional" className="optional-heading"><span className="eyebrow">OPTIONAL MODULES</span><h2>可选扩展模块</h2><p>不同企业会开启不同模块；需要时再展开维护。</p></div>
    {optionalSections.map((section) => <details className="optional-module" key={section.key}><summary><span>{section.title}{section.sensitive && <em>敏感</em>}</span><small>{section.description}</small></summary><RecordSection title={section.title} description={section.description} fields={section.fields} addLabel={section.addLabel} {...recordProps(section.key, profile[section.key], section.create)} /></details>)}
    <details className="optional-module"><summary><span>亲属/回避关系声明<em>敏感</em></span><small>对应北森 relativesDeclaration，部分金融、央国企等网申会要求。</small></summary><section><FieldGrid values={profile.additional as unknown as Record<string, string>} fields={[{ key: "relativesDeclaration", label: "亲属任职、利益冲突或回避关系说明", textarea: true, wide: true }]} onChange={updateAdditional} /></section></details>
    <footer><button className="primary" onClick={() => void save()}>保存全部</button><span>{status}</span></footer>
  </main>;
}
