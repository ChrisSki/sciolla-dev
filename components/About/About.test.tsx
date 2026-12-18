import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";
import type { Experience } from "@/lib/content/types";
import { About } from "./About";

const experience: Experience[] = [
  { name: "Hootsuite", role: "Marketing Engineer", years: "2024–present", body: "Design system.", order: 1 },
  { name: "AviationDNA", role: "Founder", years: "2025–present", body: "A monorepo.", order: 2 },
  { name: "Guru", role: "Growth Engineer", years: "2014–2023", body: "Marketing site.", order: 3 },
];

test("About shows the intro, then each role in the order given, then the CV download", () => {
  render(<About intro="Front-end engineer." experience={experience} />, {
    wrapper: XrayProvider,
  });
  const about = screen.getByRole("region", { name: "About" });

  expect(within(about).getByText("Front-end engineer.")).toBeVisible();

  const items = within(about).getAllByRole("article");
  expect(items.map((item) => within(item).getByRole("heading", { level: 3 }).textContent)).toEqual([
    "Hootsuite",
    "AviationDNA",
    "Guru",
  ]);
  expect(items[0]).toHaveTextContent("Marketing Engineer");
  expect(items[0]).toHaveTextContent("2024–present");
  expect(items[0]).toHaveTextContent("Design system.");

  const cv = within(about).getByRole("link", { name: "Download CV" });
  expect(cv).toHaveAttribute("href", "/chris-sciolla-cv.pdf");
  expect(cv).toHaveAttribute("download");
});
