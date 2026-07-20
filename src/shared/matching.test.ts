import { describe, expect, it } from "vitest";
import { matchField, normalizeText } from "./matching";

describe("中文字段匹配", () => {
  it("优先识别常见中文标签", () => {
    expect(matchField("手机号码：*")).toEqual({ fieldKey: "basic.phone", score: 1 });
    expect(matchField("毕业院校").fieldKey).toBe("education.0.school");
    expect(matchField("期望薪资（元/月）").fieldKey).toBe("objective.expectedSalary");
  });

  it("兼容英文 name/id 形式", () => {
    expect(matchField("user_email").fieldKey).toBe("basic.email");
    expect(matchField("mobilePhone").fieldKey).toBe("basic.phone");
  });

  it("会清理常见标点和空白", () => {
    expect(normalizeText("E-mail： ")).toBe("email");
  });

  it("识别北森常见扩展字段", () => {
    expect(matchField("请输入自我评价").fieldKey).toBe("additional.selfEvaluation");
    expect(matchField("是否接受岗位调剂").fieldKey).toBe("objective.willingToRelocate");
    expect(matchField("项目职责").fieldKey).toBe("projects.0.responsibilities");
  });

  it("不为真正未知的字段制造匹配", () => {
    expect(matchField("请输入随机校验备注")).toEqual({ score: 0 });
  });
});
