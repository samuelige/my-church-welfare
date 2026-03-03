import { MemberClass } from "@/core/types";

// Pattern: Strategy
export function resolveMemberClassByAge(age: number): MemberClass {
  if (age <= 9) return "Elementary";
  if (age <= 15) return "Junior";
  return "Adult";
}
