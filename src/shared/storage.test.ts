import { describe, expect, it } from "vitest";
import { createEmptyProfile } from "./profile";
import { createProfileEntry, normalizeProfileLibrary } from "./storage";

describe("多档案存储迁移", () => {
  it("将原单档案迁移为默认档案并保留内容", () => {
    const legacy = createEmptyProfile();
    legacy.basic.name = "张三";
    legacy.internships = [{
      id: "intern-1", company: "示例公司", industry: "", department: "", title: "", location: "",
      startMonth: "2025-01", endMonth: "2025-06", description: "测试", achievements: "", departureReason: "", referee: "李老师"
    }];
    const library = normalizeProfileLibrary(undefined, legacy);
    expect(library.profiles).toHaveLength(1);
    expect(library.profiles[0].name).toBe("默认档案");
    expect(library.profiles[0].profile.basic.name).toBe("张三");
    expect(library.profiles[0].profile.internships[0].referee).toBe("李老师");
    expect(library.activeProfileId).toBe(library.profiles[0].id);
  });

  it("保留多个版本并修复失效的当前档案 ID", () => {
    const first = createProfileEntry("技术岗");
    const second = createProfileEntry("产品岗");
    second.profile.objective.desiredPosition = "产品经理";
    const library = normalizeProfileLibrary({ schemaVersion: 1, activeProfileId: "missing", profiles: [first, second] });
    expect(library.profiles.map((entry) => entry.name)).toEqual(["技术岗", "产品岗"]);
    expect(library.activeProfileId).toBe(first.id);
    expect(library.profiles[1].profile.objective.desiredPosition).toBe("产品经理");
  });
});
