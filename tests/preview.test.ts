import { isValidElement, type ReactNode } from "react";
import { expect, test } from "vitest";
import { Preview } from "../app/explore/preview";

function checkKeys(children: ReactNode) {
  const keys = new Set<string>();
  (Array.isArray(children) ? children : [children]).forEach((child) => {
    if (Array.isArray(child)) return checkKeys(child);
    if (!isValidElement<{ children?: ReactNode }>(child)) return;
    if (child.key !== null) {
      expect(keys.has(child.key), `Duplicate preview key ${child.key}`).toBe(false);
      keys.add(child.key);
    }
    checkKeys(child.props.children);
  });
}

test("Explore previews have unique sibling keys", () => {
  for (let j = 0; j <= 13; j++) checkKeys(Preview({ j }));
});
