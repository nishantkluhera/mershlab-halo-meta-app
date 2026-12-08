import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CalibrationFrontier } from "@/components/article/figures";
import { CalibrationFocusProvider } from "@/components/article/focus";
import { RewardGroupExplorer } from "@/components/article/groups";
import { CalibrationLab } from "@/components/article/lab";
import { MINIMAP_SECTIONS, SectionMinimap } from "@/components/article/minimap";
import { THEME_KEY, ThemeToggle } from "@/components/article/theme";

function renderExhibits() {
  return render(
    <CalibrationFocusProvider>
      <CalibrationFrontier />
      <CalibrationLab />
    </CalibrationFocusProvider>,
  );
}

afterEach(() => {
  document.documentElement.classList.remove("dark");
  localStorage.clear();
});

describe("Museum-grade theme switch", () => {
  it("flips the document to dark, persists the choice and flips back", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button", { name: "Switch to dark theme" });

    fireEvent.click(button);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
  });

  it("reads a theme already applied before hydration", async () => {
    document.documentElement.classList.add("dark");
    render(<ThemeToggle />);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Switch to light theme" })).toHaveAttribute(
        "aria-pressed",
        "true",
      ),
    );
  });
});

describe("KL-penalty calibration lab", () => {
  it("steps through all four regimes and keeps one readout live", () => {
    const { container } = renderExhibits();
    const steps = Array.from(container.querySelectorAll<HTMLButtonElement>(".ar-lab-step"));
    expect(steps).toHaveLength(4);
    expect(container.querySelectorAll(".ar-lab-note[data-on='true']")).toHaveLength(1);

    fireEvent.click(steps[3] as HTMLButtonElement);
    expect(steps[3]).toHaveAttribute("aria-pressed", "true");
    expect(steps[0]).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("4/69 · 5.8%")).toBeInTheDocument();
    expect(screen.getByText("45.8% ± 5.2%")).toBeInTheDocument();
    expect(screen.getByText("not evaluated")).toBeInTheDocument();
  });

  it("moves the frontier ring to the regime selected in the lab", () => {
    const { container } = renderExhibits();
    const ring = () => container.querySelector(".ar-ring");
    const before = ring()?.getAttribute("style");

    fireEvent.click(
      container.querySelectorAll<HTMLButtonElement>(".ar-lab-step")[2] as HTMLButtonElement,
    );

    expect(ring()).not.toBeNull();
    expect(ring()?.getAttribute("style")).not.toBe(before);
    expect(screen.getByText("8/69 · 11.6%")).toBeInTheDocument();
    expect(screen.getByText("95.12% · 156/164")).toBeInTheDocument();
  });

  it("traces a frontier click back into the lab", () => {
    const { container } = renderExhibits();
    const points = Array.from(container.querySelectorAll<SVGGElement>(".ar-plot [role='button']"));
    expect(points).toHaveLength(4);

    fireEvent.click(points[2] as SVGGElement);

    expect(container.querySelectorAll<HTMLButtonElement>(".ar-lab-step")[3]).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("4/69 · 5.8%")).toBeInTheDocument();
  });
});

describe("DAPO offline GRPO reward-group explorer", () => {
  it("shows the verifier reward, then the centred advantages", () => {
    const { container } = render(<RewardGroupExplorer />);
    expect(container.querySelectorAll(".ar-rgx-bar")).toHaveLength(6);
    expect(screen.getByText("mean 0.75")).toBeInTheDocument();
    expect(container.querySelector(".ar-rgx")?.getAttribute("data-mode")).toBe("reward");

    fireEvent.click(screen.getByRole("button", { name: "Group-relative Â" }));

    expect(container.querySelector(".ar-rgx")?.getAttribute("data-mode")).toBe("advantage");
    expect(screen.getByText("mean = 0")).toBeInTheDocument();
    const scales = Array.from(container.querySelectorAll(".ar-rgx-bar rect")).map(
      (bar) => bar.getAttribute("style") ?? "",
    );
    expect(scales[0]).toContain("scaleX(0.47");
    expect(scales[5]).toContain("scaleX(-0.47");
  });

  it("switches the transfer panel between IFEval and GPQA Diamond", () => {
    render(<RewardGroupExplorer />);

    expect(screen.getByText("+2.74 pp")).toBeInTheDocument();
    expect(screen.getByText("77.11% → 79.85%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "GPQA Diamond" }));

    expect(screen.getByText("+3.54 pp")).toBeInTheDocument();
    expect(screen.getByText("59.09% → 62.63%")).toBeInTheDocument();
  });
});

describe("Left-gutter section minimap", () => {
  it("lists every chapter and marks the section under the bar", async () => {
    for (const section of MINIMAP_SECTIONS) {
      const element = document.createElement("section");
      element.id = section.id;
      document.body.append(element);
    }

    const { container } = render(<SectionMinimap />);
    expect(screen.getAllByRole("link")).toHaveLength(MINIMAP_SECTIONS.length);
    expect(screen.getByRole("navigation", { name: "Article sections" })).toBeInTheDocument();

    const target = document.getElementById("grpo");
    if (!target) throw new Error("missing section stub");
    target.getBoundingClientRect = () =>
      ({
        top: 40,
        bottom: 900,
        height: 860,
        left: 0,
        right: 0,
        width: 0,
        x: 0,
        y: 40,
        toJSON: () => ({}),
      }) as DOMRect;
    for (const section of MINIMAP_SECTIONS) {
      if (section.id === "grpo") continue;
      const element = document.getElementById(section.id);
      if (element) {
        element.getBoundingClientRect = () =>
          ({
            top: 900,
            bottom: 1400,
            height: 500,
            left: 0,
            right: 0,
            width: 0,
            x: 0,
            y: 900,
            toJSON: () => ({}),
          }) as DOMRect;
      }
    }

    window.dispatchEvent(new Event("scroll"));
    await waitFor(() => {
      expect(container.querySelector('.ar-minimap a[data-active="true"]')).toHaveTextContent("04");
    });

    for (const section of MINIMAP_SECTIONS) document.getElementById(section.id)?.remove();
  });
});
