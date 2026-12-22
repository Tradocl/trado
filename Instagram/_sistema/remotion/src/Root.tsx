import React from "react";
import { Composition, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { FPS, FUENTE, H, W } from "./marca";
import * as DesdeDondeQuieras from "./reels/DesdeDondeQuieras";
import * as EnPersona from "./reels/EnPersona";
import * as EtmDia1 from "./reels/EtmDia1";
import * as Detective1 from "./reels/Detective1";
import * as Navidad from "./reels/Navidad";
import * as Directos from "./reels/Directos";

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
    <Composition id="NavidadInstagram" component={Navidad.NavidadInstagram} defaultProps={{ musica: true }}
      durationInFrames={Navidad.DURACION_INSTAGRAM} fps={FPS} width={W} height={H} />
    <Composition id="NavidadSegundaMano" component={Navidad.NavidadSegundaMano} defaultProps={{ musica: true }}
      durationInFrames={Navidad.DURACION_SEGUNDAMANO} fps={FPS} width={W} height={H} />
    <Composition id="NavidadVendedores" component={Navidad.NavidadVendedores} defaultProps={{ musica: true }}
      durationInFrames={Navidad.DURACION_VENDEDORES} fps={FPS} width={W} height={H} />
    <Composition id="NavidadEntradas" component={Navidad.NavidadEntradas} defaultProps={{ musica: true }}
      durationInFrames={Navidad.DURACION_ENTRADAS} fps={FPS} width={W} height={H} />
    <Composition id="NavidadTrato" component={Navidad.NavidadTrato}
      durationInFrames={Navidad.DURACION_TRATO} fps={FPS} width={W} height={H} />
    <Composition id="NavidadTrato2" component={Navidad.NavidadTrato2}
      durationInFrames={Navidad.DURACION_TRATO2} fps={FPS} width={W} height={H} />
    <Composition id="AbrelaPrimero" component={Directos.AbrelaPrimero}
      durationInFrames={Directos.DURACION_ABRELA} fps={FPS} width={W} height={H} />
    <Composition id="CansadoDelMetro" component={Directos.CansadoDelMetro}
      durationInFrames={Directos.DURACION_METRO} fps={FPS} width={W} height={H} />
    <Composition id="AbrelaPrimero2" component={Directos.AbrelaPrimero2}
      durationInFrames={Directos.DURACION_ABRELA2} fps={FPS} width={W} height={H} />
    <Composition id="CansadoDelMetro2" component={Directos.CansadoDelMetro2}
      durationInFrames={Directos.DURACION_METRO2} fps={FPS} width={W} height={H} />
    <Composition id="CansadoDelMetro3" component={Directos.CansadoDelMetro3}
      durationInFrames={Directos.DURACION_METRO3} fps={FPS} width={W} height={H} />
  </>
);
