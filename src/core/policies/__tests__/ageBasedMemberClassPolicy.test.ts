import { describe, expect, it } from "vitest";
import { resolveMemberClassByAge } from "@/core/policies/ageBasedMemberClassPolicy";

describe("resolveMemberClassByAge", () => {
  it("returns Elementary for ages 0-9", () => {
    expect(resolveMemberClassByAge(0)).toBe("Elementary");
    expect(resolveMemberClassByAge(9)).toBe("Elementary");
  });

  it("returns Junior for ages 10-15", () => {
    expect(resolveMemberClassByAge(10)).toBe("Junior");
    expect(resolveMemberClassByAge(15)).toBe("Junior");
  });

  it("returns Adult for ages 16 and above", () => {
    expect(resolveMemberClassByAge(16)).toBe("Adult");
    expect(resolveMemberClassByAge(99)).toBe("Adult");
  });
});
