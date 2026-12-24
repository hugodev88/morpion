import type { ReactNode } from "react";

type RootLayoutProps = {
  children: ReactNode;
};

export function RootLayout({ children }: RootLayoutProps) {
  return <>{children}</>;
}