import { useEffect, useState } from "react";

/** Scrolls to and highlights an item that the page's #hash points at. */
export function useHashHighlight(id: string) {
  const [isHighlighted, setIsHighlighted] = useState(false);
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    setIsHighlighted(true);
    document.getElementById(id)?.scrollIntoView({ block: "center" });
  }, [id]);
  return isHighlighted;
}
