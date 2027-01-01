"use client";

import { useEffect, useState } from "react";
import { waitForPreviewStylesheet } from "./tools/fonts";
import { InputMessage } from "./tools/ui";

export function FontCatalogNotice() {
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    void waitForPreviewStylesheet(document).then((loaded) => {
      if (active) setUnavailable(!loaded);
    });
    return () => { active = false; };
  }, []);
  return unavailable
    ? <InputMessage>The Google Fonts stylesheet did not load. The preview may use fallback fonts.</InputMessage>
    : null;
}
