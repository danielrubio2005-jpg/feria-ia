"use client";
import type { ComponentType } from "react";
import {
  SlideEcosistema,
  SlideMatriz,
  SlidePortada,
  SlideQueEs,
  SlideRanking,
  SlideRazonamiento,
  SlideSala,
  SlideTokens,
} from "./SlidesFundamentos";
import { SlideAmateurPro, SlideBiblioteca, SlideFramework } from "./SlidesPrompts";
import {
  SlideCierre,
  SlideCuriosidades,
  SlideErrores,
  SlideRegalo,
  SlideTest,
  SlideTrucos,
  SlideValoracion,
} from "./SlidesFinal";

/** Componente visual de cada diapositiva (el orden está en content/slides-meta.ts) */
export const SLIDE_COMPONENTS: Record<string, ComponentType> = {
  portada: SlidePortada,
  sala: SlideSala,
  "que-es": SlideQueEs,
  ecosistema: SlideEcosistema,
  razonamiento: SlideRazonamiento,
  tokens: SlideTokens,
  matriz: SlideMatriz,
  ranking: SlideRanking,
  "amateur-pro": SlideAmateurPro,
  framework: SlideFramework,
  biblioteca: SlideBiblioteca,
  trucos: SlideTrucos,
  errores: SlideErrores,
  curiosidades: SlideCuriosidades,
  regalo: SlideRegalo,
  test: SlideTest,
  valoracion: SlideValoracion,
  cierre: SlideCierre,
};
