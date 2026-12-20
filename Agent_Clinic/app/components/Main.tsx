import type { ReactNode } from "react";

export type MainProps = {
  children: ReactNode;
};

export function Main({ children }: MainProps) {
  return <main className="site-main">{children}</main>;
}
