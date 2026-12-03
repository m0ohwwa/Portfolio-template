import type React from "react";

export function handleTabListKeyDown<T extends string>(
  e: React.KeyboardEvent<HTMLElement>,
  ids: readonly T[],
  currentId: T,
  onSelect: (id: T) => void
) {
  if (ids.length === 0) return;
  const currentIndex = ids.indexOf(currentId);
  if (currentIndex === -1) return;

  let nextIndex: number | null = null;
  if (e.key === "ArrowRight") {
    nextIndex = (currentIndex + 1) % ids.length;
  } else if (e.key === "ArrowLeft") {
    nextIndex = (currentIndex - 1 + ids.length) % ids.length;
  } else if (e.key === "Home") {
    nextIndex = 0;
  } else if (e.key === "End") {
    nextIndex = ids.length - 1;
  }

  if (nextIndex === null) return;

  e.preventDefault();
  e.stopPropagation();
  const nextId = ids[nextIndex];
  onSelect(nextId);

  const container = e.currentTarget.closest("[data-tablist-container]");
  const nextButton = container?.querySelector<HTMLElement>(
    `[data-tab-id="${nextId}"]`
  );
  nextButton?.focus();
}
