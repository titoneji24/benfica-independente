import { describe, expect, it } from "vitest";
import { drawPack, rarityForRoll } from "@/lib/collectibles";

describe("collectibles", () => {
  it("uses 5% lendas, 15% momentos, 80% base", () => {
    expect(rarityForRoll(0.04)).toBe("lenda");
    expect(rarityForRoll(0.1)).toBe("momento");
    expect(rarityForRoll(0.5)).toBe("base");
  });
  it("a pack has three cards", () => {
    expect(drawPack()).toHaveLength(3);
  });
});
