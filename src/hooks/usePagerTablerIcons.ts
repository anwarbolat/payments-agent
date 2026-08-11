import { useLayoutEffect, type RefObject } from "react";

type PagerAction = "first" | "previous" | "next" | "last";

/**
 * Carbon Pager does not expose icon slots — tag nav buttons so CSS can swap in Tabler artwork.
 * Matches the banking transaction table pager pattern.
 */
export default function usePagerTablerIcons(
  pagerRef: RefObject<HTMLElement | null>,
  currentPage: number,
  lastPage: number,
) {
  useLayoutEffect(() => {
    const pager = pagerRef.current;
    if (!pager) return;

    const controls: Array<[string, PagerAction, boolean]> = [
      ["first page", "first", currentPage === 1],
      ["previous page", "previous", currentPage === 1],
      ["next page", "next", currentPage >= lastPage],
      ["last page", "last", currentPage >= lastPage],
    ];

    controls.forEach(([label, action, disabled]) => {
      const button = Array.from(pager.querySelectorAll<HTMLButtonElement>("button[aria-label]"))
        .find((candidate) => candidate.getAttribute("aria-label")?.toLowerCase().includes(label));
      if (!button) return;
      button.dataset.bankPagerAction = action;
      button.disabled = disabled;
    });
  }, [currentPage, lastPage, pagerRef]);
}
