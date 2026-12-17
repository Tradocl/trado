import React from "react";
import { Composition, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { FPS, FUENTE, H, W } from "./marca";
import * as DesdeDondeQuieras from "./reels/DesdeDondeQuieras";
import * as EnPersona from "./reels/EnPersona";
import * as EtmDia1 from "./reels/EtmDia1";
import * as Detective1 from "./reels/Detective1";
import * as Navidad from "./reels/Navidad";

loadFont({ family: FUENTE, url: staticFile("fuentes/PlusJakartaSans.ttf"), weight: "200 800" });

// Un reel por composición; el id es el que se le pasa a scripts/final.py.
export const Root: React.FC = () => (
  <>
    <Composition id="DesdeDondeQuieras" component={DesdeDondeQuieras.DesdeDondeQuieras} defaultProps={{ musica: true }}
      durationInFrames={DesdeDondeQuieras.DURACION} fps={FPS} width={W} height={H} />
    <Composition id="EnPersona" component={EnPersona.EnPersona} defaultProps={{ musica: true }}
      durationInFrames={EnPersona.DURACION} fps={FPS} width={W} height={H} />
    <Composition id="EtmDia1" component={EtmDia1.EtmDia1} defaultProps={{ musica: true }}
      durationInFrames={EtmDia1.DURACION} fps={FPS} width={W} height={H} />
    <Composition id="Detective1" component={Detective1.Detective1} defaultProps={{ musica: true }}
      durationInFrames={Detective1.DURACION} fps={FPS} width={W} height={H} />
    <Composition id="NavidadRegalo" component={Navidad.NavidadRegalo} defaultProps={{ musica: true }}
      durationInFrames={Navidad.DURACION_REGALO} fps={FPS} width={W} height={H} />
    <Composition id="NavidadEmprende" component={Navidad.NavidadEmprende} defaultProps={{ musica: true }}
      durationInFrames={Navidad.DURACION_EMPRENDE} fps={FPS} width={W} height={H} />
    <Composition id="NavidadSenales" component={Navidad.NavidadSenales} defaultProps={{ musica: true }}
      durationInFrames={Navidad.DURACION_SENALES} fps={FPS} width={W} height={H} />
  </>
);
