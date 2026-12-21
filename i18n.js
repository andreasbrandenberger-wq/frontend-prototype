import React, { createContext, useContext } from "react";
import {
  Text as RNText, TextInput as RNTextInput,
  Pressable as RNPressable, Image as RNImage
} from "react-native";
import { translate } from "./language";
export { translate } from "./language";

export const LanguageContext = createContext("de");
export function useLanguage(){return useContext(LanguageContext)}
function childrenTranslate(children,lang){
  if(Array.isArray(children))return children.map(child=>childrenTranslate(child,lang));
  return typeof children==="string"?translate(children,lang):children;
}
export function Text({children,accessibilityLabel,...p}) {
  const lang=useLanguage();
  return <RNText {...p} accessibilityLabel={translate(accessibilityLabel,lang)}>{childrenTranslate(children,lang)}</RNText>;
}
export function TextInput({placeholder,accessibilityLabel,...p}) {
  const lang=useLanguage();
  return <RNTextInput {...p} placeholder={translate(placeholder,lang)} accessibilityLabel={translate(accessibilityLabel,lang)} />;
}
export function Pressable({accessibilityLabel,...p}) {
  const lang=useLanguage();
  return <RNPressable {...p} accessibilityLabel={translate(accessibilityLabel,lang)}/>;
}
export function Image({accessibilityLabel,...p}) {
  const lang=useLanguage();
  return <RNImage {...p} accessibilityLabel={translate(accessibilityLabel,lang)}/>;
}
