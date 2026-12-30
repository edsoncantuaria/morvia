import type { Idioma } from "../formato";
import { en, type Dicionario } from "./en";
import { es } from "./es";
import { pt } from "./pt";

export type { Dicionario };

const DICIONARIOS: Record<Idioma, Dicionario> = { en, pt, es };
export const IDIOMAS: Idioma[] = ["en", "pt", "es"];

export const dicionario = (idioma: Idioma): Dicionario => DICIONARIOS[idioma];
