import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OriginStory } from "@/components/sections/OriginStory";

describe("Story anchor integrity", () => {
  it("leaves the canonical #story anchor to the Home section wrapper", () => {
    const { container } = render(<OriginStory />);

    expect(container.querySelector('[id="story"]')).toBeNull();
  });

  it("counts the classes as over 100", () => {
    render(<OriginStory />);
    expect(
      screen.getByText(/over 100 classes taught at our community university/i),
    ).toBeTruthy();
    expect(screen.queryByText(/over a hundred/i)).toBeNull();
  });
});
