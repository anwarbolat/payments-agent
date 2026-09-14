import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useBusinessFeedNavLabel } from "./useBusinessFeedNavLabel";
import { formatDocumentTitle } from "../utils/pageTitle";

/**
 * Keeps the browser tab title in sync with the current route.
 * Think of it like updating the artboard name when you switch frames in Figma.
 */
export default function useDocumentTitle() {
  const { pathname } = useLocation();
  const businessFeedLabel = useBusinessFeedNavLabel();

  useEffect(() => {
    document.title = formatDocumentTitle(pathname, { businessFeedLabel });
  }, [businessFeedLabel, pathname]);
}
