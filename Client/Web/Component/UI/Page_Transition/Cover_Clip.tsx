import { useEffect, useLayoutEffect, useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import { Use_Page_Transition_Optional } from "@Web/Component/UI/Page_Transition/Provider";
import { Page_Transition_Types } from "@Web/Component/UI/Page_Transition/Type/Index";
import {
  Get_End_Rect,
  Get_Target_Rect,
  type Expand_From_Element_Configuration,
} from "@Web/Component/UI/Page_Transition/Type/Expand_From_Element";
import type { Page_Transition_Origin } from "@Web/Component/UI/Page_Transition/Types";
import {
  Header_Transition_Easing,
  Header_Transition_Ms,
  Use_Header_Visibility,
} from "./Header_Offset";

// Knipt de inhoud van één pagina af op de zichtbare cover (Expand From Element).
//
// Een gewone overflow:hidden werkt hier niet: de cover is een zusje van de
// inhoud en staat vast in het venster, terwijl de pagina met het venster mee
// scrolt. In plaats van de inhoud te knippen (dat vraagt per frame herberekenen
// en gaf lag) tekenen we een vast masker rond de cover: een transparant vlak met
// exact de rechthoek en afronding van de cover, met een enorme box-shadow in de
// achtergrondkleur van de pagina. Er is geen scroll-listener nodig. De browser
// compositet dit als vaste laag, en bij het weg- of terugschuiven van de header
// loopt dezelfde CSS-transitie als bij de cover zelf.
//
// Settings heeft twee covers: de main cover en daarbinnen het inhoudsvlak. Geef
// dan Target_Position mee (het vlak naast de sidebar). Er komen dan twee maskers:
//   - buiten de main cover: de paginakleur
//   - tussen de main cover en het inhoudsvlak: de kleur van de main cover
// De geometrie en kleur van dit masker volgen Main_Cover_Theme, niet de
// eventueel andere Active_Cover_Theme van een nested overlay.
// Z_Index is de onderste laag. Zet een sidebar op Z_Index + 1: die ligt boven het
// binnenmasker (en blijft zichtbaar) maar onder het buitenmasker (Z_Index + 2),
// zodat hij op de rand van de main cover wordt afgeknipt.
//
// Gebruik: zet <Cover_Clip /> als eerste kind binnen <Layout> van de pagina.
const Parse_Hex = (Color: string): [number, number, number] | null => {
  const Hex = Color.replace("#", "");
  const Full =
    Hex.length === 3
      ? Hex.split("").map((Char) => Char + Char).join("")
      : Hex;
  if (!/^[0-9a-fA-F]{6}$/.test(Full)) return null;
  return [
    parseInt(Full.slice(0, 2), 16),
    parseInt(Full.slice(2, 4), 16),
    parseInt(Full.slice(4, 6), 16),
  ];
};

// Zelfde regel als de cover-laag: onder volledige dekking wordt de kleur een rgba.
const With_Alpha = (Color: string, Alpha: number) => {
  const Rgb = Parse_Hex(Color);
  if (!Rgb || Alpha >= 1) return Color;
  return `rgba(${Rgb[0]}, ${Rgb[1]}, ${Rgb[2]}, ${Math.max(0, Alpha)})`;
};

export const Cover_Clip = ({
  Z_Index = 20,
  Target_Position = null,
}: {
  Z_Index?: number;
  Target_Position?: Page_Transition_Origin | null;
}) => {
  const Transition = Use_Page_Transition_Optional();
  const {
    Resolved_Theme,
    Page_Transition_Enabled,
    Page_Transition_Type,
    Page_Transition_Customization,
  } = Use_UI();
  const Header_State = Use_Header_Visibility();

  const [, Set_Tick] = useState(0);
  const [Page_Background, Set_Page_Background] = useState("Canvas");

  // Alleen bij Page Transition aan, type Expand From Element, en zolang de
  // pagina echt bedekt is (dezelfde voorwaarde als de cover-laag zelf).
  const Active = Boolean(
    Page_Transition_Enabled &&
      Page_Transition_Type === "Expand_From_Element" &&
      Page_Transition_Types[Page_Transition_Type]?.Persists_Cover &&
      Transition?.Is_Covered
  );

  // Het eindgebied hangt van het venster af, net als bij de cover-laag.
  useEffect(() => {
    if (!Active) return;
    const On_Resize = () => Set_Tick((Tick) => Tick + 1);
    window.addEventListener("resize", On_Resize);
    return () => window.removeEventListener("resize", On_Resize);
  }, [Active]);

  // Kleur van de pagina buiten de cover. Volgt het gekozen thema.
  useLayoutEffect(() => {
    if (!Active) return;

    const Read = () => {
      const Candidates: (Element | null | undefined)[] = [
        document.querySelector("[data-app-header]")?.parentElement,
        document.body,
        document.documentElement,
      ];
      for (const Candidate of Candidates) {
        if (!Candidate) continue;
        const Color = getComputedStyle(Candidate).backgroundColor;
        if (Color && Color !== "transparent" && Color !== "rgba(0, 0, 0, 0)") {
          Set_Page_Background(Color);
          return;
        }
      }
      Set_Page_Background("Canvas");
    };

    Read();
    // De themaklasse kan een frame later op het document staan.
    const Frame = requestAnimationFrame(Read);
    return () => cancelAnimationFrame(Frame);
  }, [Active, Resolved_Theme]);

  if (!Active) return null;

  // Dit masker volgt de geometrie van de eerste/main cover. Gebruik daarom
  // Main_Cover_Theme; Cover_Theme kan na het settelen van een nested cover
  // terecht Dark worden en mag het hoofdmasker niet laten verspringen.
  const Configuration = Page_Transition_Customization[
    Transition?.Main_Cover_Theme ?? Resolved_Theme
  ][Page_Transition_Type] as Expand_From_Element_Configuration;

  // Zelfde rechthoek en afronding als Expand_Cover_Layer (Get_End_Style zonder
  // Target_Position), dus ook dezelfde padding en header-ruimte.
  const Rect = Get_End_Rect(Configuration);

  const Transition_Style = Header_State.Is_Animating
    ? `top ${Header_Transition_Ms}ms ${Header_Transition_Easing}, height ${Header_Transition_Ms}ms ${Header_Transition_Easing}`
    : "none";

  // Buitenmasker: alles buiten de main cover krijgt de paginakleur.
  const Outer = (
    <div
      aria-hidden
      data-page-cover-clip="outer"
      style={{
        position: "fixed",
        left: `${Rect.X}px`,
        top: `${Rect.Y}px`,
        width: `${Rect.Width}px`,
        height: `${Rect.Height}px`,
        borderRadius: `${Configuration.Border_Radius}px`,
        boxShadow: `0 0 0 100vmax ${Page_Background}`,
        pointerEvents: "none",
        zIndex: Target_Position ? Z_Index + 2 : Z_Index,
        transition: Transition_Style,
      }}
    />
  );

  if (!Target_Position) return Outer;

  // Binnenmasker (Settings): het vlak tussen de main cover en het inhoudsvlak
  // krijgt de kleur van de main cover, met de paginakleur eronder zodat een
  // doorzichtige cover er net zo uitziet als de echte cover-laag.
  const Inner_Rect = Get_Target_Rect(Configuration, Target_Position);
  const Inner_Radius =
    Target_Position.Border_Radius > 0
      ? Target_Position.Border_Radius
      : Configuration.Border_Radius;
  const Cover_Color = With_Alpha(Configuration.BG_Color, Configuration.Opacity);

  return (
    <>
      <div
        aria-hidden
        data-page-cover-clip="inner"
        style={{
          position: "fixed",
          left: `${Inner_Rect.X}px`,
          top: `${Inner_Rect.Y}px`,
          width: `${Inner_Rect.Width}px`,
          height: `${Inner_Rect.Height}px`,
          borderRadius: `${Inner_Radius}px`,
          boxShadow: `0 0 0 100vmax ${Cover_Color}, 0 0 0 100vmax ${Page_Background}`,
          pointerEvents: "none",
          zIndex: Z_Index,
          transition: Transition_Style,
        }}
      />
      {Outer}
    </>
  );
};

export default Cover_Clip;