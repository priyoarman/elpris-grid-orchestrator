import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import PageError from "./error";

test("explains the problem and can try again", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const retry = vi.fn();
  const error = Object.assign(new Error("boom"), { digest: "abc123" });
  render(<PageError error={error} unstable_retry={retry} />);

  expect(screen.getByRole("alert")).toBeDefined();
  expect(screen.queryByText(/boom/)).toBeNull(); // never show raw error text
  expect(screen.getByText("Error code: abc123")).toBeDefined();

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalledTimes(1);
});
