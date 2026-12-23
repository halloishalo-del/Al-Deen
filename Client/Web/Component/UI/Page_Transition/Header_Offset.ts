import { useSyncExternalStore } from "react";

// Gedeelde waarheid over de zichtbaarheid van de header. De Header schrijft
// hier, de cover leest hier. Beide gebruiken dezelfde duur en easing, zodat de
// cover exact meebeweegt met de header.
//
// Header_Transition_Ms / Easing = de waarden van de header-transitie
// (Tailwind "transition-all duration-300" gebruikt deze easing standaard).
export const Header_Transition_Ms = 300;
export const Header_Transition_Easing = "cubic-bezier(0.4, 0, 0.2, 1)";

export interface Header_Visibility_State {
  // true = header is (of wordt) weggeschoven; de cover gebruikt de ruimte.
  Is_Hidden: boolean;
  // true tijdens de beweging; alleen dan krijgt de cover een CSS-transitie, zodat
  // resize en normale updates niet vertraagd worden.
  Is_Animating: boolean;
}

type Listener = () => void;

let State: Header_Visibility_State = { Is_Hidden: false, Is_Animating: false };
let Timer: number | undefined;
const Listeners = new Set<Listener>();

const Emit = () => Listeners.forEach((Listener) => Listener());

export const Header_Visibility = {
  Get(): Header_Visibility_State {
    return State;
  },

  Subscribe(Listener: Listener) {
    Listeners.add(Listener);
    return () => {
      Listeners.delete(Listener);
    };
  },

  // Verandert zichtbaarheid mét animatie. Hidden en Animating worden in één
  // snapshot gezet, zodat de cover in dezelfde render de nieuwe hoogte én de
  // transitie krijgt.
  Set_Hidden(Next: boolean) {
    if (State.Is_Hidden === Next) return;

    State = { Is_Hidden: Next, Is_Animating: true };
    Emit();

    if (Timer !== undefined) window.clearTimeout(Timer);
    Timer = window.setTimeout(() => {
      Timer = undefined;
      State = { ...State, Is_Animating: false };
      Emit();
    }, Header_Transition_Ms + 50);
  },

  // Terug naar zichtbaar zonder animatie (bijvoorbeeld als de Header unmount).
  Reset() {
    if (Timer !== undefined) {
      window.clearTimeout(Timer);
      Timer = undefined;
    }
    if (!State.Is_Hidden && !State.Is_Animating) return;
    State = { Is_Hidden: false, Is_Animating: false };
    Emit();
  },
};

export const Use_Header_Visibility = () =>
  useSyncExternalStore(
    Header_Visibility.Subscribe,
    Header_Visibility.Get,
    Header_Visibility.Get
  );

// Scrollrichting van een eigen scrollcontainer (Settings op desktop). Daar scrolt
// het venster niet, dus Use_Scroll_Direction ziet niets. De pagina meldt hier de
// richting en de Header gebruikt die om te verbergen / tonen.
export type Container_Scroll_Direction = "up" | "down" | null;

let Container_Direction: Container_Scroll_Direction = null;
const Container_Listeners = new Set<Listener>();

export const Container_Scroll = {
  Get(): Container_Scroll_Direction {
    return Container_Direction;
  },
  Subscribe(Listener: Listener) {
    Container_Listeners.add(Listener);
    return () => {
      Container_Listeners.delete(Listener);
    };
  },
  Set(Next: Container_Scroll_Direction) {
    if (Container_Direction === Next) return;
    Container_Direction = Next;
    Container_Listeners.forEach((Listener) => Listener());
  },
};

export const Use_Container_Scroll = () =>
  useSyncExternalStore(
    Container_Scroll.Subscribe,
    Container_Scroll.Get,
    Container_Scroll.Get
  );