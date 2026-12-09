import React from "react";
import { getPublishedNavbarSettings } from "@/services/navbar.service";
import { NavbarClient, type NavbarProps } from "./NavbarClient";

export async function Navbar({ initialPromoCoupon, initialAppearance }: NavbarProps = {}) {
  const appearance = initialAppearance ?? (await getPublishedNavbarSettings());

  return (
    <NavbarClient
      initialPromoCoupon={initialPromoCoupon}
      initialAppearance={appearance}
    />
  );
}
