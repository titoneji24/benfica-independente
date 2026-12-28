import { describe, expect, it } from "vitest";
import { canCollect, drawPack, OPEN_THRESHOLD, rarityForRoll, tearProgress } from "@/lib/collectibles";

describe("collectibles", () => {
  it("uses 5% lendas, 15% momentos, 80% base", () => {
    expect(rarityForRoll(0.04)).toBe("lenda");
    expect(rarityForRoll(0.1)).toBe("momento");
    expect(rarityForRoll(0.5)).toBe("base");
  });
  it("a pack has five cards", () => {
    expect(drawPack()).toHaveLength(5);
  });
  it("opens at seventy percent and clamps leftward dragging", () => {
    expect(tearProgress(69, 100)).toBeLessThan(OPEN_THRESHOLD);
    expect(tearProgress(70, 100)).toBe(OPEN_THRESHOLD);
    expect(tearProgress(-20, 100)).toBe(0);
    expect(tearProgress(150, 100)).toBe(1);
  });
  it("requires all five cards revealed before collecting", () => {
    expect(canCollect([true, true, true, true, false])).toBe(false);
    expect(canCollect([true, true, true, true, true])).toBe(true);
    expect(canCollect([true, true, true])).toBe(false);
  });
});
