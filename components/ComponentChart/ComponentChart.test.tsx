import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ComponentChart } from "./ComponentChart";
import { sampleData } from "./sample-data";

test("screen readers get every month's value in the chart's name", () => {
  render(<ComponentChart data={sampleData} />);

  expect(
    screen.getByRole("img", {
      name: "Bar chart of design system components per month: May 3, Jun 5, Jul 8, Aug 8, Sep 12, Oct 15, Nov 19, Dec 22.",
    }),
  ).toBeInTheDocument();
});

test("each bar shows its value and month", () => {
  render(<ComponentChart data={sampleData} />);
  const chart = screen.getByRole("img");

  for (const month of ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]) {
    expect(chart).toHaveTextContent(month);
  }
  expect(chart).toHaveTextContent(/^3May5Jun8Jul8Aug12Sep15Oct19Nov22Dec$/);
});
