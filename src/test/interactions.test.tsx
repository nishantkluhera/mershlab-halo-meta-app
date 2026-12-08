import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalibrationFocusProvider } from "@/components/article/focus";
import { CalibrationFrontier, GrpoDeltaPlot } from "@/components/article/figures";
import { CopyButton, ReadingProgress } from "@/components/article/primitives";

function renderFrontier() {
  return render(
    <CalibrationFocusProvider>
      <CalibrationFrontier />
    </CalibrationFocusProvider>,
  );
}

describe("Calibration frontier", () => {
  it("renders four regime points and a non-dominated frontier path", () => {
    const { container } = renderFrontier();

    expect(screen.getAllByRole("button")).toHaveLength(4);
    expect(container.querySelector("[data-frontier]")).not.toBeNull();
    expect(screen.getByText("Pareto frontier")).toBeInTheDocument();
  });

  it("traces the hovered regime into the fixed-height readout", () => {
    renderFrontier();

    const readout = screen.getByText(/Hover or focus a checkpoint/);
    const dpo2 = screen.getByRole("button", { name: /meta_dpo_v2/ });

    fireEvent.mouseOver(dpo2);
    expect(readout).toHaveTextContent("meta_dpo_v2 · β=0.003");
    expect(readout).toHaveTextContent("8/69 leaks");

    fireEvent.mouseOut(dpo2);
    expect(readout).toHaveTextContent("Hover or focus a checkpoint");
  });

  it("pins a regime on click and releases it with Escape", () => {
    renderFrontier();

    const base = screen.getByRole("button", { name: /Base Glimmer/ });
    expect(base).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(base);
    expect(base).toHaveAttribute("aria-pressed", "true");

    fireEvent.keyDown(base, { key: "Escape" });
    expect(base).toHaveAttribute("aria-pressed", "false");
  });
});

describe("GRPO delta plot", () => {
  it("staggers rows and dims siblings on hover", () => {
    const { container } = render(<GrpoDeltaPlot />);
    const rows = Array.from(container.querySelectorAll(".ar-grpo-row"));
    expect(rows).toHaveLength(6);

    const [first, second] = rows;
    if (!first || !second) throw new Error("GRPO plot should render six rows");

    expect(second.querySelector(".ar-delta-bar")?.getAttribute("style")).toContain("45ms");

    fireEvent.mouseOver(second);
    expect(first).toHaveAttribute("data-dim", "true");
    expect(second).not.toHaveAttribute("data-dim");

    fireEvent.mouseOut(second);
    expect(first).not.toHaveAttribute("data-dim");
  });
});

describe("Copy and progress chrome", () => {
  it("swaps Copy to Copied in place", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    render(<CopyButton text="python dpo.py" label="Copy reproduction" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy reproduction" }));

    expect(await screen.findByText("Copied")).toBeInTheDocument();
  });

  it("mounts the reading hairline outside the document flow", () => {
    const { container } = render(<ReadingProgress />);
    const bar = container.querySelector(".ar-progress");

    expect(bar).toHaveAttribute("aria-hidden", "true");
    expect(bar?.getAttribute("style")).toContain("scaleX(");
  });
});
