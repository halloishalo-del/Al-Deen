import React, { useCallback, useMemo, useState } from "react";
import { Use_UI } from "@Web/Context/UI/Index";
import { Default_Slider_Configuration } from "./Preset/Default";
import type { Slider_Appearance, Slider_Properties, Slider_Theme } from "./Types";
export type { Slider_Appearance, Slider_Design, Slider_Mark, Slider_Properties, Slider_Theme } from "./Types";

export const Slider: React.FC<Slider_Properties> = ({ Value, Default_Value = 0, Min = 0, Max = 100, Step = 1, On_Value_Change, Disabled = false, Label, Marks = [], Show_Value, Value_Format = v => String(v), Theme = "System", Design = "Default", Designs = {}, Appearance, Class_Name_String, Style_Properties, "aria-label": Aria_Label, "aria-describedby": Aria_Describedby }) => {
 const UI = Use_UI();
 const [Internal_Value, Set_Internal_Value] = useState(Default_Value);
 const [Focused, Set_Focused] = useState(false);
 const Controlled = Value !== undefined;
 const Raw_Value = Controlled ? Number(Value) : Internal_Value;
 const Safe_Min = Number.isFinite(Min) ? Min : 0;
 const Safe_Max = Number.isFinite(Max) && Max > Safe_Min ? Max : Safe_Min + 100;
 const Safe_Step = Number.isFinite(Step) && Step > 0 ? Step : 1;
 const Current = Math.min(Safe_Max, Math.max(Safe_Min, Number.isFinite(Raw_Value) ? Raw_Value : Safe_Min));
 const Theme_Mode: Slider_Theme = Theme === "System" ? UI.Slider_Resolved_Theme : Theme;
 const Custom_Design = Design === "System" || Design === "Default" ? undefined : Designs[Design];
 const Base = UI.Slider_Customization ?? Custom_Design?.Themes[Theme_Mode] ?? Default_Slider_Configuration[Theme_Mode];
 const Config: Slider_Appearance = { ...Base, ...Appearance };
 const Percent = ((Current - Safe_Min) / (Safe_Max - Safe_Min)) * 100;
 const Display_Value = Show_Value ?? Config.Show_Value;
 const Change = useCallback((Next: number) => { const Clamped = Math.min(Safe_Max, Math.max(Safe_Min, Next)); if (!Controlled) Set_Internal_Value(Clamped); On_Value_Change?.(Clamped); }, [Safe_Min, Safe_Max, Controlled, On_Value_Change]);
 const Root_Style = useMemo<React.CSSProperties>(() => ({ display: "grid", gap: 8, opacity: Disabled ? Config.Disabled_Opacity : 1, ...Style_Properties }), [Disabled, Config.Disabled_Opacity, Style_Properties]);
 const Track_Style: React.CSSProperties = { height: Config.Track_Height, borderRadius: Config.Track_Radius, background: `linear-gradient(to right, ${Config.Track_Active} 0%, ${Config.Track_Active} ${Percent}%, ${Config.Track_Inactive} ${Percent}%, ${Config.Track_Inactive} 100%)`, transition: `background ${Config.Animation_Duration}ms ease` };
 const Input_Style: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: Config.Thumb_Size, margin: 0, opacity: 0, cursor: Disabled ? "not-allowed" : "pointer" };
 const Thumb_Style: React.CSSProperties = { position: "absolute", left: `${Percent}%`, top: "50%", width: Config.Thumb_Size, height: Config.Thumb_Size, borderRadius: "50%", background: Config.Thumb_Color, border: `${Config.Thumb_Border_Width}px solid ${Config.Thumb_Border}`, boxShadow: Config.Thumb_Shadow, transform: "translate(-50%, -50%)", pointerEvents: "none", transition: `left ${Config.Animation_Duration}ms ease` };
 return <div className={Class_Name_String} style={Root_Style}>
  {(Label !== undefined || Display_Value) && <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>{Label !== undefined && <label style={{color:Config.Label_Color,fontSize:Config.Label_Font_Size}}>{Label}</label>}{Display_Value && <output style={{color:Config.Value_Color,fontSize:Config.Value_Font_Size,fontVariantNumeric:"tabular-nums"}}>{Value_Format(Current)}</output>}</div>}
  <div style={{position:"relative",height:Math.max(Config.Thumb_Size,Config.Track_Height),display:"flex",alignItems:"center",...Track_Style,outline:Focused ? `${Config.Focus_Width}px solid ${Config.Focus_Color}` : "none",outlineOffset:Focused ? 4 : 0}}>
   <div aria-hidden="true" style={Track_Style as React.CSSProperties & {position?:string}} />
   <div aria-hidden="true" style={Thumb_Style} />
   <input type="range" min={Safe_Min} max={Safe_Max} step={Safe_Step} value={Current} disabled={Disabled} aria-label={Aria_Label ?? (typeof Label === "string" ? Label : "Slider")} aria-describedby={Aria_Describedby} onChange={e => Change(Number(e.target.value))} onFocus={() => Set_Focused(true)} onBlur={() => Set_Focused(false)} style={Input_Style} />
  </div>
  {Marks.length > 0 && <div style={{display:"flex",justifyContent:"space-between",gap:4}}>{Marks.filter(M => M.Value >= Safe_Min && M.Value <= Safe_Max).map((Mark, I) => <div key={`${Mark.Value}-${I}`} style={{display:"grid",justifyItems:"center",gap:4,color:Config.Mark_Color,fontSize:11}}><span style={{width:Config.Mark_Size,height:Config.Mark_Size,borderRadius:"50%",background:Config.Mark_Color}} />{Mark.Label ?? Mark.Value}</div>)}</div>}
 </div>;
};
export default Slider;
