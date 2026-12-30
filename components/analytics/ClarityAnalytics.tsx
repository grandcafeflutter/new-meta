"use client";

import { useEffect } from "react";
import Clarity from "@microsoft/clarity";

const DEFAULT_CLARITY_PROJECT_ID = "10134ytnr10";

export default function ClarityAnalytics() {
  const projectId =
    process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || DEFAULT_CLARITY_PROJECT_ID;

  useEffect(() => {
    Clarity.init(projectId);
  }, [projectId]);

  return null;
}
