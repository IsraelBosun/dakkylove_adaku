"use client";

import { useEffect } from "react";
import { writeBag } from "@/lib/bag-store";

// Empties the bag once a payment is confirmed.
export function ClearBag() {
  useEffect(() => {
    writeBag([]);
  }, []);
  return null;
}
