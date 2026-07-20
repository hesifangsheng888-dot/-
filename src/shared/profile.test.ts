import { describe, expect, it } from "vitest";
import { normalizeProfile } from "./profile";

describe("北森式档案迁移", () => {
  it("保留旧版档案并迁移期望信息", () => {
    const migrated = normalizeProfile({
      schemaVersion: 1,
      basic: { name: "张三", birthMonth: "2001-08", phone: "13800138000" },
      additional: { expectedSalary: "15k-20k", earliestStartDate: "2026-07" },
      education: [{ id: "edu-1", school: "示例大学", degree: "本科", major: "计算机", startMonth: "2020-09", endMonth: "2024-06", score: "90" }]
    } as never);
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.basic.name).toBe("张三");
    expect(migrated.basic.birthDate).toBe("2001-08");
    expect(migrated.objective.expectedSalary).toBe("15k-20k");
    expect(migrated.education[0].school).toBe("示例大学");
    expect(migrated.education[0].gpa).toBe("");
  });
});
