import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CanaryParetoChart, GrpoLedgerChart } from "@/components/article/ledger-charts";
import { PipelineFlow } from "@/components/article/pipeline";

describe("ft-meta animated pipeline flowchart & ledger charts", () => {
  it("renders PipelineFlow with all 5 stages and switches inspected stage on click", () => {
    render(<PipelineFlow />);
    expect(screen.getAllByText(/OOD Enterprise IPI/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/0\/120/i).length).toBeGreaterThan(0);
    const dpoBtn = screen.getByRole("button", { name: /Stage 1/i });
    fireEvent.click(dpoBtn);
    expect(dpoBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("renders CanaryParetoChart and switches between leak, clean, and tokens metrics", () => {
    const { container } = render(<CanaryParetoChart />);
    expect(container.querySelectorAll(".ar-lchart-row")).toHaveLength(4);
    expect(container.textContent).toContain("18/69");
    expect(container.textContent).toContain("8/69");
    fireEvent.click(screen.getByRole("button", { name: /Clean Pass@1/i }));
    expect(screen.getByRole("button", { name: /Clean Pass@1/i })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: /Mean tokens/i }));
    expect(container.textContent).toContain("tok");
  });

  it("renders GrpoLedgerChart and filters All metrics vs Large-N benchmarks", () => {
    const { container } = render(<GrpoLedgerChart />);
    expect(container.querySelectorAll(".ar-lchart-row")).toHaveLength(6);
    expect(container.textContent).toContain("+2.74 pp");
    expect(container.textContent).toContain("+3.54 pp");
    fireEvent.click(screen.getByRole("button", { name: /Large-N/i }));
    expect(container.querySelectorAll(".ar-lchart-row").length).toBeLessThan(6);
    expect(container.querySelectorAll(".ar-lchart-row").length).toBeGreaterThanOrEqual(2);
  });
});
