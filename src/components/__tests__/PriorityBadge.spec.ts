import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import PriorityBadge from "@/components/PriorityBadge.vue";

describe("PriorityBadge", () => {
  it("renders the priority label and rounded score", () => {
    const wrapper = mount(PriorityBadge, {
      props: { level: "HIGH", score: 65.5 },
    });

    expect(wrapper.find(".priority-label").text()).toBe("High");
    expect(wrapper.find(".priority-score").text()).toBe("66");
    expect(wrapper.attributes("aria-label")).toBe("AI Priority Score: 65.5 / 100");
    expect(wrapper.find('[role="tooltip"]').text()).toContain(
      "AI Priority Score: 65.5 / 100",
    );
    expect(wrapper.classes()).toContain("priority-high");
  });

  it("includes breakdown reason in the tooltip when provided", () => {
    const wrapper = mount(PriorityBadge, {
      props: {
        level: "HIGH",
        score: 65.5,
        breakdown: {
          urgencyScore: 48,
          volumeScore: 17.5,
          daysUntilDue: 3,
          reason: "Urgency 48/65 (due in 3d) + Volume 17.5/35 (100 units)",
        },
      },
    });

    expect(wrapper.attributes("aria-label")).toBe(
      "AI Priority Score: 65.5 / 100 — Urgency 48/65 (due in 3d) + Volume 17.5/35 (100 units)",
    );
    expect(wrapper.find(".tooltip-reason").text()).toBe(
      "Urgency 48/65 (due in 3d) + Volume 17.5/35 (100 units)",
    );
  });

  it("applies the expected class and label for each priority level", () => {
    const levels = [
      { level: "CRITICAL" as const, label: "Critical", cls: "priority-critical" },
      { level: "MEDIUM" as const, label: "Medium", cls: "priority-medium" },
      { level: "LOW" as const, label: "Low", cls: "priority-low" },
    ];

    for (const item of levels) {
      const wrapper = mount(PriorityBadge, {
        props: { level: item.level, score: 12.3 },
      });
      expect(wrapper.find(".priority-label").text()).toBe(item.label);
      expect(wrapper.classes()).toContain(item.cls);
    }
  });
});
