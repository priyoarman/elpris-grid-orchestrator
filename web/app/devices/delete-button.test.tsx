import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { DeleteButton } from "./delete-button";

vi.mock("./actions", () => ({ deleteDeviceAction: vi.fn() }));
afterEach(() => vi.restoreAllMocks());

test("asks first, and does nothing if you say no", () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  render(<DeleteButton id="abc" name="Car" />);

  const button = screen.getByRole("button", { name: "Delete Car" });
  const notCancelled = fireEvent.submit(button.closest("form")!);

  expect(confirm).toHaveBeenCalledWith("Delete Car?");
  expect(notCancelled).toBe(false); // the submit was stopped
});
