import type React from "react";

const ARROW_KEY_DIRECTION: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

const FOCUSABLE_CONTROL_SELECTOR = [
  "a[href]",
  "button:not(:disabled)",
  "input[type='button']:not(:disabled)",
  "input[type='submit']:not(:disabled)",
  "input[type='reset']:not(:disabled)",
  "[role='button'][tabindex]:not([tabindex='-1'])",
  "[role='link'][tabindex]:not([tabindex='-1'])",
].join(", ");

function isEditableTarget(target: Element) {
  if (
    target.closest(
      "textarea, select, [contenteditable]:not([contenteditable='false']), [role='textbox'], [role='combobox'], [role='slider']"
    )
  ) {
    return true;
  }

  const input = target.closest("input");
  return Boolean(
    input && !["button", "submit", "reset"].includes(input.getAttribute("type") ?? "")
  );
}

function isVisibleAndEnabled(element: HTMLElement) {
  if (
    element.tabIndex < 0 ||
    element.getAttribute("aria-disabled") === "true" ||
    element.closest("[inert], [aria-hidden='true']")
  ) {
    return false;
  }

  const style = window.getComputedStyle(element);
  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    element.getClientRects().length > 0
  );
}

export function handleGlobalArrowKeyNavigation(e: KeyboardEvent) {
  const direction = ARROW_KEY_DIRECTION[e.key];
  if (
    !direction ||
    e.defaultPrevented ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    !(e.target instanceof Element) ||
    isEditableTarget(e.target)
  ) {
    return;
  }

  const focusedControl = e.target.closest<HTMLElement>(
    FOCUSABLE_CONTROL_SELECTOR
  );
  if (!focusedControl) return;

  const activeDialog = document.querySelector<HTMLElement>(
    '[role="dialog"][aria-modal="true"]'
  );
  const scope: ParentNode = activeDialog ?? document;
  const controls = Array.from(
    scope.querySelectorAll<HTMLElement>(FOCUSABLE_CONTROL_SELECTOR)
  ).filter(isVisibleAndEnabled);

  if (controls.length === 0) return;

  const currentIndex = controls.indexOf(focusedControl);
  const nextIndex =
    currentIndex === -1
      ? direction > 0
        ? 0
        : controls.length - 1
      : (currentIndex + direction + controls.length) % controls.length;

  e.preventDefault();
  e.stopPropagation();
  controls[nextIndex].focus();
}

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
