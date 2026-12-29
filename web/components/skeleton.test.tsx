import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { Skeleton } from "./skeleton";

test("pulses only when motion is allowed, and can start later", () => {
  const { container } = render(<Skeleton className="h-4" delay={300} />);
  const bone = container.firstElementChild as HTMLElement;

  expect(bone.className).toContain("motion-safe:animate-skeleton");
  expect(bone.className).toContain("h-4");
  expect(bone.style.animationDelay).toBe("300ms");
  expect(bone.getAttribute("aria-hidden")).toBe("true"); // shapes aren't read out
});
