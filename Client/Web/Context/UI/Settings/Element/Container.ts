import { useCallback, useMemo } from "react";
import type { Theme_Mode } from "@Web/Component/UI/Button/Types";
import type {
  Container_Configuration,
  Container_Configuration_Map,
} from "@Web/Component/UI/Container/Types";
import type {
  UI_Storage,
  UI_Custom_Design_ID,
  UI_Container_System_Overrides,
} from "../../Storage";
import { Create_Default_UI_Storage } from "../../Storage";
import {
  Copy_Container_Configuration,
  Get_Resolved_Container_Configuration,
} from "./Helpers";

type SetStorage = import("react").Dispatch<
  import("react").SetStateAction<UI_Storage>
>;

/**
 * Container appearance settings.
 * The selected Design may vary globally, but Light/Dark mode is always
 * resolved from the single global Theme preference. Containers have no
 * independent Theme selection or Custom Theme configuration.
 */
export function useContainerSettings(
  Storage: UI_Storage,
  Set_Storage: SetStorage
) {
  const Container_Customization = useMemo<Container_Configuration_Map>(
    () => ({
      Light: Storage.Element.Container.Default.Light,
      Dark: Storage.Element.Container.Default.Dark,
    }),
    [
      Storage.Element.Container.Default.Light,
      Storage.Element.Container.Default.Dark,
    ]
  );

  const Resolved_Container_Customization = useMemo(
    () => Get_Resolved_Container_Configuration(Storage),
    [Storage]
  );

  const Update_Container_Single_Property = useCallback(
    <K extends keyof Container_Configuration>(
      Theme: Theme_Mode,
      Key: K,
      Value: Container_Configuration[K]
    ) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Container;
        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Container: {
              ...Current,
              Default: {
                ...Current.Default,
                [Theme]: {
                  ...Current.Default[Theme],
                  [Key]: Value,
                },
              },
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Update_Container_Design_Property = useCallback(
    <K extends keyof Container_Configuration>(
      Design_ID: "Default" | UI_Custom_Design_ID,
      Theme: Theme_Mode,
      Key: K,
      Value: Container_Configuration[K]
    ) => {
      Set_Storage((Previous) => {
        const Current = Previous.Element.Container;

        if (Design_ID === "Default") {
          return {
            ...Previous,
            Element: {
              ...Previous.Element,
              Container: {
                ...Current,
                Default: {
                  ...Current.Default,
                  [Theme]: {
                    ...Current.Default[Theme],
                    [Key]: Value,
                  },
                },
              },
            },
          };
        }

        const Existing_Design = Current.Custom[Design_ID];
        if (!Existing_Design) return Previous;

        return {
          ...Previous,
          Element: {
            ...Previous.Element,
            Container: {
              ...Current,
              Custom: {
                ...Current.Custom,
                [Design_ID]: {
                  ...Existing_Design,
                  [Theme]: {
                    ...Existing_Design[Theme],
                    [Key]: Value,
                  },
                },
              },
            },
          },
        };
      });
    },
    [Set_Storage]
  );

  const Update_Container_System_Override = useCallback(
    (
      Key: keyof UI_Container_System_Overrides,
      Value:
        | Container_Configuration["Padding"]
        | Container_Configuration["Margin"]
    ) => {
      Set_Storage((Previous) => ({
        ...Previous,
        Element: {
          ...Previous.Element,
          Container: {
            ...Previous.Element.Container,
            System: {
              ...Previous.Element.Container.System,
              Overrides: {
                ...Previous.Element.Container.System.Overrides,
                [Key]: Value,
              },
            },
          },
        },
      }));
    },
    [Set_Storage]
  );

  const Set_Container_Full_Configuration = useCallback(
    (New_Config: Container_Configuration_Map) => {
      Set_Storage((Previous) => ({
        ...Previous,
        Element: {
          ...Previous.Element,
          Container: {
            ...Previous.Element.Container,
            Default: {
              ...Previous.Element.Container.Default,
              Light: Copy_Container_Configuration(New_Config.Light),
              Dark: Copy_Container_Configuration(New_Config.Dark),
            },
          },
        },
      }));
    },
    [Set_Storage]
  );

  const Reset_Container_To_Defaults = useCallback(() => {
    const Defaults = Create_Default_UI_Storage().Element.Container.Default;
    Set_Storage((Previous) => ({
      ...Previous,
      Element: {
        ...Previous.Element,
        Container: {
          ...Previous.Element.Container,
          Default: {
            Light: Copy_Container_Configuration(Defaults.Light),
            Dark: Copy_Container_Configuration(Defaults.Dark),
          },
        },
      },
    }));
  }, [Set_Storage]);

  return {
    Container_Customization,
    Resolved_Container_Customization,
    Update_Container_Single_Property,
    Update_Container_Design_Property,
    Update_Container_System_Override,
    Set_Container_Full_Configuration,
    Reset_Container_To_Defaults,
  };
}

// Public storage contract exports.
/** Container element storage contract and defaults. */
export { Create_Default_Container_Storage } from "../../Storage";
export type {
  UI_Container_System_Overrides,
  UI_Container_Element_Storage,
} from "../../Storage";
