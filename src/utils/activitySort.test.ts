import { describe, expect, it } from "vitest";
import { sortActivityNewestFirst } from "./mockDates";

describe("sortActivityNewestFirst", () => {
  it("orders same-day events by clock time, newest first", () => {
    const items = [
      { id: "earlier", timestamp: "12 Oct 2026", time: "2:11 pm" },
      { id: "later", timestamp: "12 Oct 2026", time: "2:47 pm" },
    ];

    expect(sortActivityNewestFirst(items).map((item) => item.time)).toEqual(["2:47 pm", "2:11 pm"]);
  });

  it("uses derived clock from id when time is omitted", () => {
    const items = [
      { id: "cus-1-out-1-payment", timestamp: "08 Oct 2026" },
      { id: "cus-1-out-1-edited", timestamp: "08 Oct 2026" },
    ];
    const sorted = sortActivityNewestFirst(items);
    expect(sorted[0].id).not.toBe(sorted[1].id);
    expect(
      sortActivityNewestFirst([...items].reverse()).map((item) => item.id),
    ).toEqual(sorted.map((item) => item.id));
  });
});
