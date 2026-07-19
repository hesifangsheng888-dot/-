export const FIELD_ALIASES: Record<string, string[]> = {
  "basic.name": ["姓名", "真实姓名", "应聘人姓名", "name", "full name"],
  "basic.gender": ["性别", "gender", "sex"],
  "basic.phone": ["手机", "手机号码", "手机号", "联系电话", "电话号码", "phone", "mobile", "tel"],
  "basic.email": ["邮箱", "电子邮箱", "email", "e-mail", "mail"],
  "basic.idNumber": ["身份证", "身份证号", "证件号码", "证件号", "id card", "identity"],
  "basic.wechat": ["微信", "微信号", "wechat", "weixin"],
  "basic.politicalStatus": ["政治面貌", "政治身份"],
  "basic.birthDate": ["出生年月", "出生日期", "生日", "birth", "birthday"],
  "basic.idType": ["证件类型", "证件类别"],
  "basic.nationality": ["国籍", "nationality"],
  "basic.ethnicity": ["民族", "ethnicity"],
  "basic.maritalStatus": ["婚姻状况", "婚姻状态"],
  "basic.nativePlace": ["籍贯", "祖籍"],
  "basic.hukouLocation": ["户口所在地", "户籍所在地", "户口地址"],
  "basic.currentCity": ["现居城市", "现居地", "目前所在地", "所在城市"],
  "basic.currentAddress": ["现居地址", "详细地址", "通讯地址", "联系地址"],
  "basic.postalCode": ["邮政编码", "邮编", "postcode", "zipcode"],
  "basic.emergencyContactName": ["紧急联系人姓名", "紧急联系人"],
  "basic.emergencyContactRelation": ["紧急联系人关系", "与紧急联系人关系"],
  "basic.emergencyContactPhone": ["紧急联系人电话", "紧急联系电话"],
  "basic.height": ["身高", "height"],
  "basic.weight": ["体重", "weight"],
  "objective.desiredPosition": ["期望职位", "期望岗位", "应聘职位", "目标岗位"],
  "objective.jobType": ["求职类型", "招聘类型", "应聘类型"],
  "objective.desiredLocations": ["期望工作地点", "意向城市", "期望城市", "工作地点意向"],
  "objective.expectedSalary": ["期望薪资", "期望薪水", "薪资要求", "期望月薪", "salary"],
  "objective.currentSalary": ["当前薪资", "目前薪资", "现薪资"],
  "objective.earliestStartDate": ["最早到岗时间", "到岗时间", "可入职时间", "入职日期"],
  "objective.sourceChannel": ["信息来源", "获知渠道", "招聘渠道", "从何处得知"],
  "objective.willingToRelocate": ["是否接受岗位调剂", "是否接受地点调剂", "是否接受调剂", "接受调剂", "是否服从调剂"],
  "education.0.school": ["毕业院校", "就读学校", "学校名称", "学校", "院校", "university", "school"],
  "education.0.schoolType": ["院校类型", "学校类型"],
  "education.0.college": ["学院", "院系", "系别"],
  "education.0.degree": ["学历", "最高学历", "学位", "degree", "education"],
  "education.0.major": ["专业", "所学专业", "专业名称", "major"],
  "education.0.startMonth": ["入学时间", "教育开始时间", "就读开始时间"],
  "education.0.endMonth": ["毕业时间", "教育结束时间", "就读结束时间"],
  "education.0.score": ["成绩", "平均分"],
  "education.0.gpa": ["gpa", "平均绩点"],
  "education.0.majorRank": ["专业排名", "班级排名", "综合排名"],
  "education.0.fullTime": ["培养方式", "学习形式", "是否全日制"],
  "experience.0.company": ["公司", "公司名称", "单位名称", "工作单位", "company", "employer"],
  "experience.0.industry": ["所属行业", "公司行业", "行业"],
  "experience.0.department": ["所在部门", "部门名称", "部门"],
  "experience.0.title": ["职位", "职位名称", "岗位", "职务", "position", "job title"],
  "experience.0.startMonth": ["工作开始时间", "实习开始时间", "入职时间"],
  "experience.0.endMonth": ["工作结束时间", "实习结束时间", "离职时间"],
  "experience.0.description": ["工作职责", "工作内容", "经历描述", "岗位职责", "description"],
  "experience.0.achievements": ["工作业绩", "主要业绩", "工作成果"],
  "experience.0.departureReason": ["离职原因", "离职理由"],
  "internships.0.company": ["实习单位", "实习公司"],
  "internships.0.title": ["实习岗位", "实习职位"],
  "internships.0.startMonth": ["实习开始时间"],
  "internships.0.endMonth": ["实习结束时间"],
  "internships.0.description": ["实习内容", "实习职责", "实习描述"],
  "projects.0.name": ["项目名称", "项目名"],
  "projects.0.role": ["项目角色", "担任角色", "项目职务"],
  "projects.0.startMonth": ["项目开始时间"],
  "projects.0.endMonth": ["项目结束时间"],
  "projects.0.description": ["项目描述", "项目介绍"],
  "projects.0.responsibilities": ["项目职责", "个人职责"],
  "projects.0.achievements": ["项目成果", "项目业绩"],
  "awards.0.name": ["奖项名称", "荣誉名称", "获奖名称"],
  "awards.0.level": ["奖项级别", "获奖级别"],
  "awards.0.date": ["获奖时间"],
  "certificates.0.name": ["证书名称", "资格证书"],
  "certificates.0.level": ["证书等级", "证书级别"],
  "certificates.0.score": ["证书成绩", "考试成绩"],
  "languages.0.language": ["语种", "外语语种", "语言种类"],
  "languages.0.level": ["语言水平", "熟练程度", "掌握程度"],
  "languages.0.certificate": ["语言证书", "外语证书", "英语等级"],
  "family.0.name": ["家庭成员姓名", "家属姓名"],
  "family.0.relation": ["家庭成员关系", "与本人关系", "亲属关系"],
  "family.0.employer": ["家庭成员工作单位", "亲属工作单位"],
  "additional.website": ["个人网站", "个人主页", "作品集", "portfolio", "website", "homepage"],
  "additional.github": ["github", "代码仓库", "开源主页"],
  "additional.skills": ["技能", "技能关键词", "技术栈", "专业技能", "skills"],
  "additional.selfEvaluation": ["自我评价", "个人评价", "自我介绍"],
  "additional.portfolio": ["作品集", "作品链接", "portfolio"],
  "additional.relativesDeclaration": ["亲属关系声明", "亲属任职情况", "回避关系", "利益冲突声明"]
};

export const normalizeText = (value: string) => value.toLowerCase().replace(/[\s:：*()（）_\-\/\\.]/g, "");

export function matchField(text: string): { fieldKey?: string; score: number } {
  const normalized = normalizeText(text);
  if (!normalized) return { score: 0 };
  let result: { fieldKey?: string; score: number } = { score: 0 };
  for (const [fieldKey, aliases] of Object.entries(FIELD_ALIASES)) {
    for (const alias of aliases) {
      const candidate = normalizeText(alias);
      if (normalized === candidate && result.score < 1) result = { fieldKey, score: 1 };
      else if ((normalized.includes(candidate) || (candidate.length >= 3 && candidate.includes(normalized))) && result.score < 0.82) {
        result = { fieldKey, score: 0.82 };
      }
    }
  }
  return result;
}
