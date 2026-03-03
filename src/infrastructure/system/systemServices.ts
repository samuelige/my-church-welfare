import { randomUUID } from "node:crypto";
import { Clock, IdGenerator } from "@/core/contracts";

// Pattern: Strategy (System Services)
export function createUuidGenerator(): IdGenerator {
  return {
    generate: () => randomUUID(),
  };
}

// Pattern: Strategy (System Services)
export function createSystemClock(): Clock {
  return {
    nowIso: () => new Date().toISOString(),
  };
}
