import { describe, expect, it } from "vitest";
import { navigation } from "@/content/navigation";
import { normalize, searchEntries, searchIndex } from "./search";

describe("site search", () => {
  it("lists every dashboard section", () => {
    const count = navigation.flatMap((group) => group.items).length;
    expect(searchIndex.filter((entry) => entry.id.startsWith("section-"))).toHaveLength(count);
  });

  it("has unique ids and text in both languages", () => {
    expect(new Set(searchIndex.map((entry) => entry.id)).size).toBe(searchIndex.length);
    for (const entry of searchIndex) {
      expect(entry.title.en && entry.title.es && entry.description.en && entry.description.es).toBeTruthy();
    }
  });

  it("finds entries in English or Spanish, with or without accents", () => {
    expect(searchEntries("monitors", "en")[0]?.id).toBe("section-monitors");
    expect(searchEntries("monitores", "es")[0]?.id).toBe("section-monitors");
    expect(searchEntries("catalogo", "es").map((e) => e.id)).toContain("doc-catalog");
    expect(searchEntries("tienda", "es")[0]?.id).toBe("shop");
    expect(searchEntries("caso de estudio", "es")[0]?.id).toBe("case-qa-engineering-lab");
    expect(normalize("Búsqueda")).toBe("busqueda");
  });

  it("needs every word to match and ranks title matches first", () => {
    expect(searchEntries("cart coupon", "en").map((e) => e.id)).toEqual(["shop-cart"]);
    expect(searchEntries("zzz", "en")).toEqual([]);
    expect(searchEntries("", "en")).toHaveLength(searchIndex.length);
  });
});
