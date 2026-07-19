import { describe, expect, it } from "vitest";
import { createEmptyProfile } from "./profile";
import { mergeParsedResume, parseResumeText } from "./resumeParser";

const sample = `
张三
手机：138 0013 8000  邮箱：zhangsan@example.com
性别：男  出生年月：2001-08
政治面貌：中共党员

教育经历
2020.09 - 2024.06 示例大学
专业：计算机科学与技术  学历：本科  GPA：3.8

工作经历
2023.07 - 2023.12 示例科技有限公司
职位：前端开发实习生

专业技能
TypeScript、React、Node.js
GitHub：https://github.com/example
`;

describe("简历文本解析", () => {
  it("提取常见中文简历字段", () => {
    const parsed = parseResumeText(sample);
    expect(parsed.basic.name).toBe("张三");
    expect(parsed.basic.phone).toBe("13800138000");
    expect(parsed.basic.email).toBe("zhangsan@example.com");
    expect(parsed.basic.gender).toBe("男");
    expect(parsed.education?.school).toContain("示例大学");
    expect(parsed.education?.school).toBe("示例大学");
    expect(parsed.education?.major).toBe("计算机科学与技术");
    expect(parsed.experience?.company).toContain("示例科技有限公司");
    expect(parsed.additional.github).toBe("https://github.com/example");
  });

  it("仅补全空字段，不覆盖用户已有内容", () => {
    const current = createEmptyProfile();
    current.basic.name = "保留的姓名";
    const merged = mergeParsedResume(current, parseResumeText(sample));
    expect(merged.basic.name).toBe("保留的姓名");
    expect(merged.basic.phone).toBe("13800138000");
    expect(merged.education).toHaveLength(1);
  });
});
