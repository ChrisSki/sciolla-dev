import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "./page";

test("homepage shows its content", () => {
  render(<Home />);

  expect(screen.getByRole("main")).toHaveTextContent("Hello world!");
});
