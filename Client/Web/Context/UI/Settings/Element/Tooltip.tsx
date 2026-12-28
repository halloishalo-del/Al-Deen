import * as React from "react";
import { Tooltip_Provider } from "@Web/Component/UI/Tooltip/Index";

export interface Tooltip_Element_Properties {
  children: React.ReactNode;
}

/**
 * Mounts the shared Radix Tooltip provider for the application.
 * Individual tooltip components continue to use Tooltip/Index directly.
 */
export const Tooltip_Element: React.FC<Tooltip_Element_Properties> = ({
  children,
}) => <Tooltip_Provider>{children}</Tooltip_Provider>;

export default Tooltip_Element;
