import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ArrivalGlow from "./ArrivalGlow";

describe("ArrivalGlow", () => {
  it("adds the reusable glow class without replacing the container semantics", () => {
    const markup = renderToStaticMarkup(
      ArrivalGlow({
        as: "section",
        className: "attention-card",
        "aria-label": "Attention",
        children: createElement("p", null, "Review these actions"),
      }),
    );

    expect(markup).toContain("<section");
    expect(markup).toContain('class="attention-card arrival-glow"');
    expect(markup).toContain('aria-label="Attention"');
  });

  it("preserves the container without animating when inactive", () => {
    const markup = renderToStaticMarkup(
      ArrivalGlow({
        active: false,
        className: "attention-card",
        children: createElement("p", null, "Review these actions"),
      }),
    );

    expect(markup).toContain('class="attention-card"');
    expect(markup).not.toContain("arrival-glow");
  });
});
