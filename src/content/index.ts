type ProfileValue = { key: string; value: string };
type CorrectionMap = Record<string, { fieldKey: string }>;

const FIELD_ALIASES: Record<string, string[]> = {
  "basic.name": ["姓名", "真实姓名", "应聘人姓名", "name", "fullname"],
  "basic.gender": ["性别", "gender", "sex"],
  "basic.phone": ["手机", "手机号码", "手机号", "联系电话", "电话号码", "phone", "mobile", "tel"],
  "basic.email": ["邮箱", "电子邮箱", "email", "e-mail", "mail"],
  "basic.idNumber": ["身份证", "身份证号", "证件号码", "证件号", "idcard", "identity"],
  "basic.wechat": ["微信", "微信号", "wechat", "weixin"],
  "basic.politicalStatus": ["政治面貌", "政治身份"],
  "basic.birthDate": ["出生年月", "出生日期", "生日", "birth", "birthday"],
  "education.0.school": ["毕业院校", "就读学校", "学校名称", "学校", "院校", "university", "school"],
  "education.0.degree": ["学历", "最高学历", "学位", "degree", "education"],
  "education.0.major": ["专业", "所学专业", "专业名称", "major"],
  "education.0.startMonth": ["入学时间", "教育开始时间", "就读开始时间"],
  "education.0.endMonth": ["毕业时间", "教育结束时间", "就读结束时间"],
  "education.0.score": ["成绩", "绩点", "gpa", "平均分"],
  "experience.0.company": ["公司", "公司名称", "单位名称", "工作单位", "company", "employer"],
  "experience.0.title": ["职位", "职位名称", "岗位", "职务", "position", "jobtitle"],
  "experience.0.startMonth": ["工作开始时间", "入职时间"],
  "experience.0.endMonth": ["工作结束时间", "离职时间"],
  "experience.0.description": ["工作职责", "工作内容", "经历描述", "岗位职责", "description"],
  "additional.website": ["个人网站", "个人主页", "作品集", "portfolio", "website", "homepage"],
  "additional.github": ["github", "代码仓库", "开源主页"],
  "additional.skills": ["技能", "技能关键词", "技术栈", "专业技能", "skills"],
  "objective.expectedSalary": ["期望薪资", "期望薪水", "薪资要求", "期望月薪", "salary"],
  "objective.earliestStartDate": ["最早到岗时间", "到岗时间", "可入职时间", "入职日期"]
};

const BEISEN_FIELD_ALIASES: Record<string, string[]> = {
  "basic.idType": ["证件类型", "证件类别"], "basic.nationality": ["国籍", "nationality"], "basic.ethnicity": ["民族"],
  "basic.maritalStatus": ["婚姻状况", "婚姻状态"], "basic.nativePlace": ["籍贯", "祖籍"], "basic.hukouLocation": ["户口所在地", "户籍所在地", "户口地址"],
  "basic.currentCity": ["现居城市", "现居地", "目前所在地", "所在城市"], "basic.currentAddress": ["现居地址", "详细地址", "通讯地址", "联系地址"],
  "basic.postalCode": ["邮政编码", "邮编"], "basic.emergencyContactName": ["紧急联系人姓名", "紧急联系人"],
  "basic.emergencyContactRelation": ["紧急联系人关系", "与紧急联系人关系"], "basic.emergencyContactPhone": ["紧急联系人电话", "紧急联系电话"],
  "basic.height": ["身高", "height"], "basic.weight": ["体重", "weight"],
  "objective.desiredPosition": ["期望职位", "期望岗位", "应聘职位", "目标岗位"], "objective.jobType": ["求职类型", "招聘类型", "应聘类型"],
  "objective.desiredLocations": ["期望工作地点", "意向城市", "期望城市", "工作地点意向"], "objective.currentSalary": ["当前薪资", "目前薪资", "现薪资"],
  "objective.sourceChannel": ["信息来源", "获知渠道", "招聘渠道", "从何处得知"], "objective.willingToRelocate": ["是否接受岗位调剂", "是否接受地点调剂", "是否接受调剂", "接受调剂", "是否服从调剂"],
  "education.0.schoolType": ["院校类型", "学校类型"], "education.0.college": ["学院", "院系", "系别"], "education.0.gpa": ["gpa", "平均绩点"],
  "education.0.majorRank": ["专业排名", "班级排名", "综合排名"], "education.0.fullTime": ["培养方式", "学习形式", "是否全日制"],
  "experience.0.industry": ["所属行业", "公司行业"], "experience.0.department": ["所在部门", "部门名称"], "experience.0.achievements": ["工作业绩", "主要业绩", "工作成果"],
  "experience.0.departureReason": ["离职原因", "离职理由"], "internships.0.company": ["实习单位", "实习公司"], "internships.0.title": ["实习岗位", "实习职位"],
  "internships.0.startMonth": ["实习开始时间"], "internships.0.endMonth": ["实习结束时间"], "internships.0.description": ["实习内容", "实习职责", "实习描述"],
  "projects.0.name": ["项目名称", "项目名"], "projects.0.role": ["项目角色", "担任角色", "项目职务"], "projects.0.startMonth": ["项目开始时间"],
  "projects.0.endMonth": ["项目结束时间"], "projects.0.description": ["项目描述", "项目介绍"], "projects.0.responsibilities": ["项目职责", "个人职责"],
  "projects.0.achievements": ["项目成果", "项目业绩"], "awards.0.name": ["奖项名称", "荣誉名称", "获奖名称"], "awards.0.level": ["奖项级别", "获奖级别"],
  "awards.0.date": ["获奖时间"], "certificates.0.name": ["证书名称", "资格证书"], "certificates.0.level": ["证书等级", "证书级别"],
  "certificates.0.score": ["证书成绩", "考试成绩"], "languages.0.language": ["语种", "外语语种", "语言种类"], "languages.0.level": ["语言水平", "熟练程度", "掌握程度"],
  "languages.0.certificate": ["语言证书", "外语证书", "英语等级"], "family.0.name": ["家庭成员姓名", "家属姓名"], "family.0.relation": ["家庭成员关系", "与本人关系", "亲属关系"],
  "family.0.employer": ["家庭成员工作单位", "亲属工作单位"], "additional.selfEvaluation": ["自我评价", "个人评价", "自我介绍"],
  "additional.portfolio": ["作品集", "作品链接", "portfolio"], "additional.relativesDeclaration": ["亲属关系声明", "亲属任职情况", "回避关系", "利益冲突声明"]
};

type BeisenModuleConfig = {
  token: string;
  prefix?: string;
  addText?: string;
  anchorLabel?: string;
  fields: Record<string, string>;
};

const BEISEN_MODULES: BeisenModuleConfig[] = [
  { token: "PerfectPersonProfile", fields: { "姓名": "basic.name", "性别": "basic.gender", "籍贯": "basic.nativePlace", "手机号": "basic.phone", "邮箱": "basic.email", "最高学历": "education.0.degree", "学习形式": "education.0.fullTime", "毕业院校": "education.0.school", "专业名称": "education.0.major", "毕业时间": "education.0.endMonth", "获取招聘信息渠道": "objective.sourceChannel" } },
  { token: "PerfectApplicantProject", prefix: "projects", addText: "添加项目经历", anchorLabel: "项目名称", fields: { "项目名称": "name", "开始时间": "startMonth", "结束时间": "endMonth", "项目描述": "description", "项目中职责": "responsibilities" } },
  { token: "PerfectLang", prefix: "languages", addText: "添加语言能力", anchorLabel: "语言类型", fields: { "语言类型": "language", "掌握程度": "level", "听说": "listeningSpeaking", "读写": "readingWriting" } },
  { token: "PerfectApplicantInternship", prefix: "internships", addText: "添加实习经历", anchorLabel: "单位名称", fields: { "单位名称": "company", "开始时间": "startMonth", "结束时间": "endMonth", "实习内容": "description", "证明人": "referee" } },
  { token: "PerfectAwards", prefix: "awards", addText: "添加获奖情况", anchorLabel: "奖项", fields: { "奖项": "name", "获奖级别": "level", "获奖时间": "date" } },
  { token: "PerfectSchoolPractice", prefix: "campusExperiences", addText: "添加在校实践", anchorLabel: "实践名称", fields: { "开始时间": "startMonth", "结束时间": "endMonth", "实践名称": "organization", "实践描述": "description" } },
  { token: "PerfectAddressInfo", fields: { "详细地址": "basic.currentAddress", "邮编": "basic.postalCode", "电子邮箱": "basic.email", "手机": "basic.phone" } }
];

const normalize = (text: string) => text.toLowerCase()
  .replace(/请(?:输入|填写|选择)|请输入|请填写|请选择|您的|本人|必填|选填|信息/g, "")
  .replace(/[\s:：*()（）_\-\/\\.,，。?？]/g, "");
const clean = (text?: string | null) => (text ?? "").replace(/\s+/g, " ").trim();
const isVisible = (element: Element) => Boolean(element.getClientRects().length && getComputedStyle(element).visibility !== "hidden");
const isNativeControl = (element: Element): element is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement =>
  element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement;

function fieldFingerprint(element: HTMLElement, label: string, context = ""): string {
  const nativeName = isNativeControl(element) ? element.name : "";
  const kind = element.dataset.resumeAutofillKind ?? (element instanceof HTMLInputElement ? element.type : element.tagName.toLowerCase());
  return [context, kind, nativeName, element.id, normalize(label)].join("|");
}

function beisenModuleFor(element: HTMLElement): BeisenModuleConfig | undefined {
  const moduleId = element.closest<HTMLElement>("[id*='_Recruitment_extPerfect']")?.id ?? "";
  return BEISEN_MODULES.find((module) => moduleId.includes(module.token));
}

function exactLabel(element: HTMLElement): string {
  const wrapper = element.closest(".form-item");
  return clean(wrapper?.querySelector<HTMLElement>(".form-item__title .form-item__text, .form-item__title label")?.textContent);
}

function desiredRows(profileValues: ProfileValue[], prefix: string): number {
  let maximum = -1;
  for (const item of profileValues) {
    const match = item.key.match(new RegExp(`^${prefix}\\.(\\d+)\\.`));
    if (match && item.value.trim()) maximum = Math.max(maximum, Number(match[1]));
  }
  return maximum + 1;
}

function currentBeisenRows(module: BeisenModuleConfig): number {
  if (!module.anchorLabel) return 0;
  return Array.from(document.querySelectorAll<HTMLElement>(".form-item")).filter((item) => {
    const moduleId = item.closest<HTMLElement>("[id*='_Recruitment_extPerfect']")?.id ?? "";
    const label = clean(item.querySelector<HTMLElement>(".form-item__title .form-item__text, .form-item__title label")?.textContent);
    return moduleId.includes(module.token) && label === module.anchorLabel && isVisible(item);
  }).length;
}

async function ensureBeisenRows(profileValues: ProfileValue[]) {
  for (const module of BEISEN_MODULES.filter((item) => item.prefix && item.addText && item.anchorLabel)) {
    const wanted = Math.min(desiredRows(profileValues, module.prefix!), 10);
    let current = currentBeisenRows(module);
    while (current < wanted) {
      const textNode = Array.from(document.querySelectorAll<HTMLElement>("span,button,div")).find((item) => clean(item.textContent) === module.addText && isVisible(item));
      const addButton = textNode?.closest<HTMLElement>("[id$='_addButton']") ?? textNode?.parentElement;
      if (!addButton) break;
      addButton.click();
      await wait(250);
      const next = currentBeisenRows(module);
      if (next <= current) break;
      current = next;
    }
  }
}

function getTexts(element: HTMLElement) {
  const labelFor = element.id ? document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(element.id)}"]`) : null;
  const parentLabel = element.closest("label");
  // Prefer the real form item. A broad class match would stop at Beisen's
  // `.form-item__control` child and lose the title stored on its parent.
  const wrapper = element.closest(".ant-form-item, .el-form-item, .form-item, .form-group")
    ?? element.closest("[class*='formItem'], [class*='form-item']");
  const wrapperLabel = wrapper?.querySelector<HTMLElement>(".form-item__title .form-item__text, .form-item__title label, label, .ant-form-item-label, .el-form-item__label");
  const native = isNativeControl(element) ? element : element.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input,textarea,select");
  const dataText = ["data-field-name", "data-field-code", "data-name", "data-title"].map((name) => wrapper?.getAttribute(name) || element.getAttribute(name)).filter(Boolean).join(" ");
  return [
    { source: "label", text: clean(wrapperLabel?.textContent || labelFor?.innerText || parentLabel?.innerText) },
    { source: "aria-label", text: clean(element.getAttribute("aria-label") || native?.getAttribute("aria-label")) },
    { source: "placeholder", text: clean(native?.getAttribute("placeholder") || element.getAttribute("placeholder")) },
    { source: "data", text: clean(dataText) },
    { source: "name/id", text: clean(`${native?.name ?? ""} ${native?.id ?? ""} ${element.id} ${native?.getAttribute("autocomplete") ?? ""}`) }
  ].filter((item) => item.text);
}

function dictionaryMatch(texts: { source: string; text: string }[], dynamicAliases: Record<string, string[]> = {}, element?: HTMLElement) {
  const sourceWeight: Record<string, number> = { label: 1, "aria-label": 0.94, placeholder: 0.9, data: 0.88, "name/id": 0.78 };
  let best: { fieldKey?: string; confidence: number; label: string; source: string } = { confidence: 0, label: texts[0]?.text ?? "未命名字段", source: texts[0]?.source ?? "unknown" };
  for (const item of texts) {
    const haystack = normalize(item.text);
    if (!haystack) continue;
    for (const [fieldKey, aliases] of Object.entries({ ...FIELD_ALIASES, ...BEISEN_FIELD_ALIASES, ...dynamicAliases })) {
      for (const alias of aliases) {
        const needle = normalize(alias);
        if (!needle) continue;
        const containment = haystack.includes(needle) || (needle.length >= 3 && needle.includes(haystack));
        const base = haystack === needle ? 1 : containment ? Math.min(0.94, 0.76 + Math.min(0.18, needle.length / Math.max(haystack.length, 1) * 0.18)) : 0;
        const confidence = base * (sourceWeight[item.source] ?? 0.6);
        if (confidence > best.confidence) best = { fieldKey, confidence, label: item.text, source: item.source };
      }
    }
  }
  const native = element && (isNativeControl(element) ? element : element.querySelector<HTMLInputElement>("input"));
  if (native instanceof HTMLInputElement) {
    const typed = native.type === "email" ? { fieldKey: "basic.email", confidence: 0.98 } : native.type === "tel" ? { fieldKey: "basic.phone", confidence: 0.93 } : undefined;
    if (typed && typed.confidence > best.confidence) best = { ...typed, label: best.label, source: "input-type" };
  }
  return best;
}

function collectLogicalControls(): HTMLElement[] {
  const controls: HTMLElement[] = [];
  const captured = new Set<Element>();
  const beisenFormRoot = document.querySelector<HTMLElement>(".ux-standard-form");
  document.querySelectorAll<HTMLElement>(".form-item, .ant-form-item, .el-form-item").forEach((wrapper) => {
    if (!isVisible(wrapper) || wrapper.classList.contains("form-item_is-static")) return;
    const control = wrapper.querySelector<HTMLElement>(":scope > .form-item__control, :scope > .ant-form-item-control, :scope > .el-form-item__content");
    if (!control) return;
    const radios = Array.from(control.querySelectorAll<HTMLInputElement>("input[type='radio']")).filter(isVisible);
    if (radios.length) {
      control.dataset.resumeAutofillKind = "radio-group";
      controls.push(control); captured.add(control); radios.forEach((radio) => captured.add(radio)); return;
    }
    const phoenixRadioGroup = control.querySelector<HTMLElement>(".phoenix-radio-group");
    if (phoenixRadioGroup && isVisible(phoenixRadioGroup)) {
      phoenixRadioGroup.dataset.resumeAutofillKind = "phoenix-radio-group";
      controls.push(phoenixRadioGroup); captured.add(phoenixRadioGroup); return;
    }
    const phoenixSelect = control.querySelector<HTMLElement>(".phoenix-select:not(.phoenix-select--disabled)");
    if (phoenixSelect && isVisible(phoenixSelect)) {
      phoenixSelect.dataset.resumeAutofillKind = "phoenix-select";
      controls.push(phoenixSelect); captured.add(phoenixSelect); phoenixSelect.querySelectorAll("input").forEach((input) => captured.add(input)); return;
    }
    const dateRoot = control.querySelector<HTMLElement>(".phoenix-date-picker, .phoenix-date-time-picker-wrap, .phoenix-date-range-selector, .phoenix-month-range-selector");
    if (dateRoot && isVisible(dateRoot)) {
      const dateInput = dateRoot.querySelector<HTMLInputElement>("input") ?? dateRoot;
      dateInput.dataset.resumeAutofillKind = "phoenix-date";
      controls.push(dateInput); captured.add(dateInput); return;
    }
    const candidates = Array.from(control.querySelectorAll<HTMLElement>("input,textarea,select,[contenteditable='true']"));
    const candidate = candidates.find((item) => {
      if (!isVisible(item)) return false;
      if (item instanceof HTMLInputElement && ["hidden", "password", "file", "submit", "button", "checkbox", "radio"].includes(item.type)) return false;
      return !(item instanceof HTMLInputElement || item instanceof HTMLTextAreaElement || item instanceof HTMLSelectElement) || !item.disabled;
    });
    if (candidate) { candidate.dataset.resumeAutofillKind = candidate instanceof HTMLInputElement ? candidate.type || "text" : candidate.tagName.toLowerCase(); controls.push(candidate); captured.add(candidate); }
  });
  document.querySelectorAll<HTMLElement>("input,textarea,select,[contenteditable='true'],[role='combobox']").forEach((element) => {
    if (beisenFormRoot && !beisenFormRoot.contains(element)) return;
    if (captured.has(element) || element.closest(".form-item, .ant-form-item, .el-form-item") || !isVisible(element)) return;
    if (element instanceof HTMLInputElement && ["hidden", "password", "file", "submit", "button", "checkbox", "radio"].includes(element.type)) return;
    if (isNativeControl(element) && element.disabled) return;
    element.dataset.resumeAutofillKind = element instanceof HTMLInputElement ? element.type || "text" : element.tagName.toLowerCase();
    controls.push(element);
  });
  return controls;
}

async function scan(profileValues: ProfileValue[], corrections: CorrectionMap) {
  await ensureBeisenRows(profileValues);
  const values = new Map(profileValues.map((item) => [item.key, item.value]));
  const dynamicAliases: Record<string, string[]> = {};
  profileValues.forEach((item) => {
    const match = item.key.match(/^customQuestions\.(\d+)\.question$/);
    if (match && item.value.trim()) dynamicAliases[`customQuestions.${match[1]}.answer`] = [item.value.trim()];
  });
  const elements = collectLogicalControls();
  const occurrence = new Map<string, number>();
  const moduleOccurrence = new Map<string, number>();
  return elements.map((element, elementIndex) => {
    const texts = getTexts(element);
    const native = isNativeControl(element) ? element : element.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input,textarea,select");
    const label = texts[0]?.text ?? native?.name ?? element.id ?? "未命名字段";
    const module = beisenModuleFor(element);
    const moduleLabel = exactLabel(element) || label;
    const occurrenceKey = module?.prefix ? `${module.prefix}|${moduleLabel}` : "";
    const rowIndex = occurrenceKey ? (moduleOccurrence.get(occurrenceKey) ?? 0) : 0;
    if (occurrenceKey) moduleOccurrence.set(occurrenceKey, rowIndex + 1);
    const moduleField = module?.fields[moduleLabel];
    const contextualFieldKey = moduleField ? (module.prefix ? `${module.prefix}.${rowIndex}.${moduleField}` : moduleField) : undefined;
    const needsRegionConfirmation = contextualFieldKey === "basic.nativePlace";
    const context = module ? `${module.token}:${rowIndex}` : "";
    const fingerprint = fieldFingerprint(element, label, context);
    const count = (occurrence.get(fingerprint) ?? 0) + 1;
    occurrence.set(fingerprint, count);
    const elementId = `resume-autofill-${elementIndex}-${count}`;
    element.dataset.resumeAutofillId = elementId;
    const remembered = corrections[fingerprint]?.fieldKey;
    const matched = dictionaryMatch(texts, dynamicAliases, element);
    const fieldKey = remembered ?? contextualFieldKey ?? matched.fieldKey;
    return {
      elementId,
      fingerprint,
      label,
      source: remembered ? "已记住的修正" : needsRegionConfirmation ? "北森地区控件需人工确认" : contextualFieldKey ? "北森模块定位" : matched.source,
      tag: element.tagName.toLowerCase(),
      inputType: element.dataset.resumeAutofillKind ?? (element instanceof HTMLInputElement ? element.type || "text" : element.tagName.toLowerCase()),
      fieldKey,
      value: fieldKey ? values.get(fieldKey) : undefined,
      confidence: remembered ? 1 : needsRegionConfirmation ? 0.65 : contextualFieldKey ? 1 : Number(matched.confidence.toFixed(2))
    };
  });
}

function dispatchFrameworkEvents(element: HTMLElement) {
  element.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  element.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  element.dispatchEvent(new Event("blur", { bubbles: true, composed: true }));
}

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function activateElement(element: HTMLElement) {
  element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 1, isPrimary: true }));
  element.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  element.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 1, isPrimary: true }));
  element.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
  element.click();
}

function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(element, value);
  dispatchFrameworkEvents(element);
}

async function fillAreaSelector(container: HTMLElement, value: string): Promise<boolean> {
  const regionKey = (text: string) => normalize(text).replace(/特别行政区|壮族自治区|回族自治区|维吾尔自治区|自治区|省|市$/g, "");
  const expected = regionKey(value.split(/[\/／,，]/)[0]);
  let option: HTMLElement | undefined;
  for (let attempt = 0; attempt < 25 && !option; attempt += 1) {
    option = Array.from(container.querySelectorAll<HTMLElement>("li,span,div")).filter((item) => {
      const text = clean(item.textContent);
      return isVisible(item) && text && regionKey(text) === expected;
    }).sort((left, right) => left.querySelectorAll("*").length - right.querySelectorAll("*").length)[0];
    if (!option) await wait(100);
  }
  if (!option) { document.body.click(); return false; }
  const areaItem = option.closest<HTMLElement>(".area-item-container");
  activateElement(areaItem?.querySelector<HTMLElement>(".icon-container") ?? areaItem ?? option);
  let selectedCount = 0;
  for (let attempt = 0; attempt < 10 && !selectedCount; attempt += 1) {
    await wait(100);
    selectedCount = Number(clean(container.querySelector<HTMLElement>(".select-data-num-text")?.textContent));
  }
  if (!selectedCount) { document.body.click(); return false; }
  const confirm = Array.from(container.querySelectorAll<HTMLElement>("button,span,div")).filter(isVisible)
    .filter((item) => clean(item.textContent) === "确定")
    .sort((left, right) => left.querySelectorAll("*").length - right.querySelectorAll("*").length)[0];
  if (!confirm) { document.body.click(); return false; }
  confirm.click();
  await wait(100);
  return true;
}

async function chooseCalendarYear(calendar: HTMLElement, year: number): Promise<boolean> {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const years = Array.from(calendar.querySelectorAll<HTMLElement>(".phoenix-calendar-year-panel-year")).filter(isVisible);
    const target = years.find((item) => Number.parseInt(clean(item.textContent), 10) === year);
    if (target) { target.click(); await wait(80); return true; }
    const numeric = years.map((item) => Number.parseInt(clean(item.textContent), 10)).filter(Number.isFinite);
    if (!numeric.length) return false;
    const selector = year < Math.min(...numeric) ? ".phoenix-calendar-year-panel-prev-decade-btn" : ".phoenix-calendar-year-panel-next-decade-btn";
    const navigation = calendar.querySelector<HTMLElement>(selector);
    if (!navigation) return false;
    navigation.click(); await wait(80);
  }
  return false;
}

async function fillPhoenixCalendar(calendar: HTMLElement, value: string): Promise<boolean> {
  const parts = value.match(/^(\d{4})[-/.年](\d{1,2})(?:[-/.月](\d{1,2}))?/);
  if (!parts) return false;
  const year = Number(parts[1]); const month = Number(parts[2]); const day = Number(parts[3] ?? "1");
  const monthOnly = calendar.classList.contains("phoenix-calendar-month-calendar");
  const yearTrigger = calendar.querySelector<HTMLElement>(monthOnly ? ".phoenix-calendar-month-panel-year-select" : ".phoenix-calendar-year-select");
  if (!yearTrigger) return false;
  yearTrigger.click(); await wait(80);
  if (!(await chooseCalendarYear(calendar, year))) return false;
  if (!monthOnly) { calendar.querySelector<HTMLElement>(".phoenix-calendar-month-select")?.click(); await wait(80); }
  const monthOption = Array.from(calendar.querySelectorAll<HTMLElement>(".phoenix-calendar-month-panel-month")).filter(isVisible)
    .find((item) => Number.parseInt(clean(item.textContent), 10) === month);
  if (!monthOption) return false;
  monthOption.click(); await wait(100);
  if (monthOnly) return true;
  const dateOption = Array.from(calendar.querySelectorAll<HTMLElement>(".phoenix-calendar-cell:not(.phoenix-calendar-prev-month-btn-day):not(.phoenix-calendar-next-month-btn-day) .phoenix-calendar-date")).filter(isVisible)
    .find((item) => Number.parseInt(clean(item.textContent), 10) === day);
  if (!dateOption) return false;
  dateOption.click(); await wait(100); return true;
}

async function fillPhoenixSelect(element: HTMLElement, value: string): Promise<boolean> {
  element.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  element.click();
  await wait(120);
  const areaSelector = Array.from(document.querySelectorAll<HTMLElement>(".area-selector-container")).find(isVisible);
  if (areaSelector) return fillAreaSelector(areaSelector, value);
  const calendar = Array.from(document.querySelectorAll<HTMLElement>(".phoenix-calendar")).find(isVisible);
  if (calendar) return fillPhoenixCalendar(calendar, value);
  const searchInput = element.querySelector<HTMLInputElement>(".phoenix-select__input, input");
  if (searchInput && !searchInput.readOnly) { setNativeValue(searchInput, value); await wait(180); }
  const optionSelectors = ".phoenix-selectList__listItem, .phoenix-single-select-list__item, [role='option'], .dropdown-item, .select-item-container";
  const options = Array.from(document.querySelectorAll<HTMLElement>(optionSelectors)).filter(isVisible);
  const expected = normalize(value);
  const option = options.find((item) => normalize(item.innerText) === expected) ?? options.find((item) => normalize(item.innerText).includes(expected) || expected.includes(normalize(item.innerText)));
  if (!option) { document.body.click(); return false; }
  option.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); option.click(); await wait(80); return true;
}

async function fillRadioGroup(element: HTMLElement, value: string): Promise<boolean> {
  const expected = normalize(value);
  const inputs = Array.from(element.querySelectorAll<HTMLInputElement>("input[type='radio']"));
  const input = inputs.find((radio) => {
    const optionText = clean(radio.closest("label")?.textContent || radio.parentElement?.parentElement?.textContent);
    return normalize(radio.value) === expected || normalize(optionText) === expected || normalize(optionText).includes(expected);
  });
  if (input && !input.disabled) { input.click(); dispatchFrameworkEvents(input); return true; }
  const phoenixOption = Array.from(element.querySelectorAll<HTMLElement>(".phoenix-radio-group__radioItem, .phoenix-radio")).find((item) => {
    const optionText = clean(item.querySelector<HTMLElement>(".phoenix-radio__radio-text")?.textContent || item.textContent);
    return normalize(optionText) === expected;
  });
  if (!phoenixOption) return false;
  (phoenixOption.querySelector<HTMLElement>(".phoenix-radio") ?? phoenixOption).click();
  await wait(60);
  return true;
}

async function fillElement(elementId: string, value: string): Promise<boolean> {
  const element = document.querySelector<HTMLElement>(`[data-resume-autofill-id="${CSS.escape(elementId)}"]`);
  if (!element) return false;
  const kind = element.dataset.resumeAutofillKind;
  if (kind === "phoenix-select") return fillPhoenixSelect(element, value);
  if (kind === "radio-group" || kind === "phoenix-radio-group") return fillRadioGroup(element, value);
  if (element instanceof HTMLSelectElement) {
    const normalized = normalize(value);
    const option = Array.from(element.options).find((item) => normalize(item.value) === normalized || normalize(item.text) === normalized || normalize(item.text).includes(normalized));
    if (!option) return false;
    element.value = option.value;
  } else if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    if (element.disabled) return false;
    const unsafe = element instanceof HTMLInputElement && ["submit", "button", "checkbox", "radio", "password", "file", "hidden"].includes(element.type);
    if (unsafe) return false;
    let next = value;
    if (element instanceof HTMLInputElement && element.type === "date" && /^\d{4}-\d{2}$/.test(next)) next += "-01";
    setNativeValue(element, next);
  } else if (element.isContentEditable) {
    element.textContent = value;
    dispatchFrameworkEvents(element);
  } else {
    const input = element.querySelector<HTMLInputElement | HTMLTextAreaElement>("input,textarea");
    if (!input) return false;
    setNativeValue(input, value);
  }
  if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) dispatchFrameworkEvents(element);
  return true;
}

async function fillFieldsSequentially(fields: { elementId: string; value: string }[]): Promise<boolean[]> {
  const results: boolean[] = [];
  for (const field of fields) {
    results.push(await fillElement(field.elementId, field.value));
    // Phoenix renders every select/calendar in a shared document-level layer.
    // Give the previous component time to close before opening the next one.
    await wait(60);
  }
  return results;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "SCAN_PAGE") {
    void scan(message.profileValues ?? [], message.corrections ?? {}).then((matches) => {
      sendResponse({ ok: true, matches, site: location.host });
    });
    return true;
  }
  if (message?.type === "FILL_FIELDS") {
    void fillFieldsSequentially(message.fields as { elementId: string; value: string }[]).then((results) => {
      sendResponse({ ok: true, filled: results.filter(Boolean).length, failed: results.filter((item) => !item).length });
    });
    return true;
  }
});
