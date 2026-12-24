/**
 * F093: a settings group is used under an h2, or inside a part of the Settings
 * screen that has its own h3, one level deeper. A group's headings say their
 * level under an h2 (3, 4); the deeper place shifts them by one
 * so the order never skips or repeats a level.
 */
import { createContext, useContext, type HTMLAttributes } from "react";

export const HeadingShift = createContext(0);

export function H({ level, ...rest }: { level: 3 | 4 } & HTMLAttributes<HTMLHeadingElement>) {
  const shifted = Math.min(level + useContext(HeadingShift), 6);
  const Tag = `h${shifted}` as "h3";
  return <Tag {...rest} />;
}
