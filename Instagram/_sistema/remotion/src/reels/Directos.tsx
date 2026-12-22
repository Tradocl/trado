import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, DEGRADADO, FUENTE, rebote, s, suave } from "../marca";
import { Destello, Rayos, Sfx } from "../piezas/efectos";

// Dos anuncios que parten con una toma realista generada con IA (public/material/directos, no va al repo):
//   AbrelaPrimero   vendedor apurado con la caja sellada → se congela → pagas con Trado, abres, ladrillo, reportas
//   CansadoDelMetro el problema dicho desde el primer cuadro → molestias → solución en 3 pasos
// Las tomas llevan "Escena recreada". Precios y personas son inventados. Lo que se dice de Trado sale de la app:
// el pago queda retenido, el comprador revisa y confirma, o reporta y la plata sigue retenida.

const ORO = "#FCD34D", ROJO = "#E5484D";
const limite = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const toma = (n: string) => staticFile(`material/directos/${n}.mp4`);

/** Texto grande que se clava; `en` negativo = ya está en el primer cuadro */
const Titular: React.FC<{ lineas: { t: string; oro?: boolean }[]; y: number; size: number; en?: number; cada?: number; hasta?: number }> = ({ lineas, y, size, en = -20, cada = 5, hasta }) => {
  const f = useCurrentFrame();
  if (hasta !== undefined && f >= hasta) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, textAlign: "center", fontFamily: FUENTE, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: "-0.04em" }}>
      {lineas.map((l, i) => {
        const k = rebote(f, en + i * cada);
        return <div key={i} style={{ color: l.oro ? ORO : C.blanco, opacity: Math.min(1, k * 2), transform: `scale(${1 + 0.5 * (1 - k)})`, textShadow: "0 4px 10px rgba(0,0,0,0.7), 0 12px 50px rgba(0,0,0,0.8)" }}>{l.t}</div>;
      })}
    </div>
  );
};

const Recreada: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: FUENTE, fontSize: 26, fontWeight: 600, color: "rgba(255,255,255,0.75)", textShadow: "0 2px 8px #000" }}>Escena recreada</div>
);

const Marca: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: DEGRADADO, fontFamily: FUENTE, color: C.blanco, overflow: "hidden" }}>{children}</AbsoluteFill>
);

const Marco: React.FC<{ children: React.ReactNode; y?: number; alto?: number }> = ({ children, y = 440, alto = 960 }) => (
  <div style={{ position: "absolute", left: 230, top: y, width: 620, height: alto, borderRadius: 80, background: "#0B0E1A", padding: 16, boxShadow: "0 40px 100px rgba(0,0,0,0.5)" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 64, overflow: "hidden", position: "relative", background: "#F3F4F8", color: C.tinta }}>{children}</div>
  </div>
);

const Cierre: React.FC<{ frase: React.ReactNode }> = ({ frase }) => {
  const f = useCurrentFrame();
  return (
    <Marca>
      <Rayos en={0} x={540} y={620} r={700} />
      <Img src={staticFile("logos/trado blanco.svg")} style={{ position: "absolute", left: 290, top: 480, width: 500, transform: `scale(${rebote(f, 0)})` }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 740, textAlign: "center", fontSize: 78, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.035em", opacity: suave(f, 8) }}>{frase}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center" }}>
        <div style={{ background: ORO, color: C.tinta, fontSize: 60, fontWeight: 800, borderRadius: 999, padding: "26px 64px", boxShadow: "0 20px 50px rgba(0,0,0,0.35)", transform: `scale(${rebote(f, 14) * (1 + 0.035 * Math.sin(f / 4))})` }}>Regístrate gratis</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, textAlign: "center", fontSize: 46, fontWeight: 700, opacity: suave(f, 22) }}>trado.cl</div>
      <Sfx nombre="brillo" en={0} vol={0.7} /><Sfx nombre="pop_agudo" en={14} vol={0.6} />
    </Marca>
  );
};

const Cadena: React.FC<{ escenas: [number, React.ReactNode][] }> = ({ escenas }) => {
  let t = 0;
  return <>{escenas.map(([d, c], i) => { const from = t; t += d; return <Sequence key={i} from={from} durationInFrames={d}>{c}</Sequence>; })}</>;
};
const suma = (a: number[]) => a.reduce((x, y) => x + y, 0);

// ================= A · Ábrela primero =================

const A = [s(4.5), s(1.7), s(4.6), s(5.2), s(3.7), s(3.6)];
export const DURACION_ABRELA = suma(A);

const AEscena: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={toma("trato_limpio")} trimBefore={s(0.6)} volume={0.8} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [0, A[0]], [1, 1.08])})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 34%, transparent 62%, rgba(0,0,0,0.55) 100%)" }} />
      <Titular y={240} size={92} hasta={s(2.2)} lineas={[{ t: "“Transfiéreme" }, { t: "y es tuyo”", oro: true }]} />
      <Titular y={240} size={92} en={s(2.2)} lineas={[{ t: "La caja viene" }, { t: "sellada…", oro: true }]} />
      <Recreada />
      <Audio src={staticFile("sfx/musica_tension.wav")} volume={0.45} />
      <Sfx nombre="golpe" en={0} vol={0.6} /><Sfx nombre="golpe" en={s(2.2)} vol={0.7} />
    </AbsoluteFill>
  );
};
const AStop: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.max(0, 1 - f / 10) * 18;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo muted src={toma("trato_limpio")} trimBefore={s(5)} playbackRate={0.05} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) brightness(0.4)", transform: `scale(1.1) translate(${t * Math.sin(f * 3)}px, ${t * Math.cos(f * 2.3)}px)` }} />
      <Titular y={640} size={150} en={0} cada={9} lineas={[{ t: "¿Y si no" }, { t: "es un celu?", oro: true }]} />
      <Destello en={0} fuerza={0.7} />
      <Sfx nombre="tachon" en={0} vol={0.9} /><Sfx nombre="golpe" en={9} vol={0.9} />
    </AbsoluteFill>
  );
};
/** El botón de transferir se da vuelta a "Pagar con Trado" y el pago queda retenido */
const APago: React.FC = () => {
  const f = useCurrentFrame();
  const giro = interpolate(f, [s(0.9), s(1.3)], [0, 180], limite), trado = giro >= 90;
  const tap = s(2.3), dedo = interpolate(f, [tap - 16, tap, tap + 4, tap + 16], [1700, 1235, 1250, 1950], limite);
  const pagado = f >= tap + 4, k = rebote(f, tap + 4);
  return (
    <Marca>
      <Titular y={250} size={76} en={0} hasta={tap + 4} lineas={[{ t: "Págalo con Trado", oro: true }]} />
      <Titular y={236} size={70} en={tap + 4} lineas={[{ t: "La plata queda retenida.", oro: true }, { t: "Todavía no es suya." }]} />
      <Marco>
        <div style={{ textAlign: "center", paddingTop: 110, fontSize: 34, fontWeight: 700, color: C.gris }}>Celular en caja sellada</div>
        <div style={{ textAlign: "center", fontSize: 104, fontWeight: 800, letterSpacing: "-0.04em" }}>$420.000</div>
        {!pagado && <div style={{ textAlign: "center", fontSize: 200, marginTop: 40 }}>📦</div>}
        {!pagado && (
          <div style={{ position: "absolute", left: 32, right: 32, bottom: 54, perspective: 900 }}>
            <div style={{ height: 124, borderRadius: 34, background: trado ? DEGRADADO : ROJO, color: C.blanco, display: "flex", gap: 16, alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, transform: `rotateX(${trado ? giro - 180 : giro}deg)` }}>
              {trado ? <>Pagar con <Img src={staticFile("logos/trado blanco.svg")} style={{ height: 44 }} /></> : "Transferir"}
            </div>
          </div>
        )}
        {pagado && (
          <div style={{ position: "absolute", left: 32, right: 32, top: 400, textAlign: "center", transform: `scale(${k})` }}>
            <div style={{ width: 210, height: 210, margin: "0 auto 40px", borderRadius: "50%", background: ORO, fontSize: 116, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 0 ${16 + 8 * Math.sin(f / 5)}px rgba(252,211,77,0.35)` }}>🔒</div>
            <div style={{ background: C.azul, color: C.blanco, borderRadius: 28, padding: "24px 0", fontSize: 46, fontWeight: 800 }}>Pago retenido</div>
          </div>
        )}
      </Marco>
      {f >= tap - 16 && f < tap + 16 && <div style={{ position: "absolute", left: 480, top: dedo, fontSize: 200 }}>👆</div>}
      <Sfx nombre="whoosh_sube" en={s(0.9)} vol={0.6} /><Sfx nombre="pop" en={tap} vol={0.7} /><Sfx nombre="candado" en={tap + 4} vol={0.9} />
    </Marca>
  );
};
/** Se abre la caja: ladrillo */
const ACaja: React.FC = () => {
  const f = useCurrentFrame();
  const abre = s(1.5), k = rebote(f, abre), tiembla = f < abre ? interpolate(f, [s(0.5), abre], [0, 12], limite) * Math.sin(f * 2.4) : 0;
  const tapa = interpolate(f, [abre, abre + 10], [0, 1], limite);
  const golpe = f >= abre ? Math.max(0, 1 - (f - abre) / 10) * 18 : 0;
  return (
    <Marca>
      <AbsoluteFill style={{ transform: `translate(${golpe * Math.sin(f * 3)}px, ${golpe * Math.cos(f * 2)}px)` }}>
        <Titular y={250} size={96} en={0} hasta={abre} lineas={[{ t: "Ahora sí," }, { t: "ábrela", oro: true }]} />
        <Titular y={240} size={140} en={abre + 4} lineas={[{ t: "Un ladrillo", oro: true }]} />
        <Rayos en={abre} x={540} y={820} r={620} />
        {f >= abre && <div style={{ position: "absolute", left: 0, right: 0, top: 960 - 390 * k, textAlign: "center", fontSize: 330, lineHeight: 1, transform: `rotate(${-8 * k}deg)` }}>🧱</div>}
        <svg width={620} height={460} viewBox="0 0 620 460" style={{ position: "absolute", left: 230, top: 870, overflow: "visible", transform: `translateX(${tiembla}px)`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.4))" }}>
          <rect x="40" y="90" width="540" height="330" rx="22" fill="#F4F5FA" />
          <rect x="40" y="90" width="540" height="330" rx="22" fill="none" stroke="#D5D9E6" strokeWidth="4" />
          <rect x="250" y="180" width="120" height="190" rx="24" fill="none" stroke="#B9BFD2" strokeWidth="8" />
          <g transform={`translate(${tapa * 400} ${tapa * 60}) rotate(${tapa * 64} 310 60)`}><rect x="20" y="30" width="580" height="92" rx="20" fill="#FFFFFF" stroke="#D5D9E6" strokeWidth="4" /></g>
        </svg>
      </AbsoluteFill>
      <Destello en={abre} fuerza={0.6} />
      <Sfx nombre="tecleo" en={s(0.5)} vol={0.4} /><Sfx nombre="caja" en={abre} vol={0.9} /><Sfx nombre="piedra" en={abre + 4} vol={0.9} /><Sfx nombre="fracaso" en={abre + 8} vol={0.6} />
    </Marca>
  );
};
const AReporta: React.FC = () => {
  const f = useCurrentFrame();
  const k = rebote(f, s(0.9));
  return (
    <Marca>
      <Titular y={300} size={112} en={0} lineas={[{ t: "Lo reportas" }]} />
      <Titular y={430} size={96} en={s(0.9)} lineas={[{ t: "y tu plata sigue" }, { t: "retenida en Trado", oro: true }]} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 780, background: C.blanco, color: C.tinta, borderRadius: 48, padding: "44px 50px", textAlign: "center", transform: `scale(${k})`, boxShadow: "0 30px 80px rgba(0,0,0,0.4)" }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.gris }}>Mientras se revisa el caso</div>
        <div style={{ fontSize: 124, fontWeight: 800, letterSpacing: "-0.04em" }}>$420.000</div>
        <div style={{ marginTop: 14, background: C.azul, color: C.blanco, borderRadius: 26, padding: "22px 0", fontSize: 44, fontWeight: 800 }}>🔒 El vendedor no la recibe</div>
      </div>
      <Sfx nombre="pop" en={0} vol={0.7} /><Sfx nombre="candado" en={s(0.9)} vol={0.9} />
    </Marca>
  );
};
export const AbrelaPrimero: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={A[0] + A[1]}><Audio src={staticFile("sfx/musica_ritmo.wav")} volume={0.4} /></Sequence>
    <Cadena escenas={[[A[0], <AEscena />], [A[1], <AStop />], [A[2], <APago />], [A[3], <ACaja />], [A[4], <AReporta />], [A[5], <Cierre frase={<>Primero revisas.<br />Después se libera.</>} />]]} />
  </AbsoluteFill>
);

// ================= B · ¿Cansado de juntarte en el metro? =================

const B = [s(3.4), s(4.2), s(1.8), s(7.2), s(3.6)];
export const DURACION_METRO = suma(B);

const BGancho: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={toma("metro")} volume={0.7} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [0, B[0]], [1, 1.07])})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 34%, transparent 50%, rgba(0,0,0,0.5) 100%)" }} />
      <Titular y={230} size={108} lineas={[{ t: "¿Cansado de" }, { t: "juntarte en" }, { t: "el metro", oro: true }]} />
      <Titular y={590} size={64} en={s(0.9)} lineas={[{ t: "para comprar o vender?" }]} />
      <Recreada />
      <Sfx nombre="golpe" en={0} vol={0.9} /><Sfx nombre="golpe" en={s(0.9)} vol={0.6} />
    </AbsoluteFill>
  );
};
const MOLESTIAS = [{ e: "⏰", a: "Cuadrar", b: "el horario" }, { e: "💵", a: "Andar con", b: "efectivo" }, { e: "👻", a: "Y que", b: "no llegue" }];
const BMolestias: React.FC = () => {
  const f = useCurrentFrame();
  const cada = B[1] / 3, i = Math.min(2, Math.floor(f / cada)), m = MOLESTIAS[i], k = rebote(f, i * cada);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo muted src={toma("metro")} trimBefore={s(1.6)} playbackRate={0.75} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(0.7) brightness(0.45)", transform: `scale(${1.15 + i * 0.16 + 0.1 * (1 - k)})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontSize: 260, lineHeight: 1, transform: `scale(${k}) rotate(${(1 - k) * -25}deg)` }}>{m.e}</div>
      <Titular key={i} y={790} size={150} en={i * cada} cada={4} lineas={[{ t: m.a }, { t: m.b, oro: true }]} />
      {[0, 1, 2].map((n) => <React.Fragment key={n}><Destello en={n * cada} fuerza={0.35} /><Sfx nombre="golpe" en={n * cada} vol={0.9} /></React.Fragment>)}
      <Sfx nombre="grillos" en={2 * cada + 8} vol={0.5} />
    </AbsoluteFill>
  );
};
const BGiro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Marca>
      <Rayos en={0} x={540} y={760} r={760} />
      <Titular y={500} size={100} en={0} lineas={[{ t: "Hazlo por envío" }, { t: "con" }]} />
      <Img src={staticFile("logos/trado blanco.svg")} style={{ position: "absolute", left: 240, top: 760, width: 600, transform: `scale(${rebote(f, 8)})` }} />
      <Destello en={0} fuerza={0.6} />
      <Sfx nombre="whoosh_sube" en={0} vol={0.7} /><Sfx nombre="brillo" en={8} vol={0.8} />
    </Marca>
  );
};
const PASOS = [
  { e: "🔒", t: "Pagas en Trado", d: "La plata queda retenida" },
  { e: "📦", t: "Te lo envían", d: "El vendedor despacha con el pago hecho" },
  { e: "✅", t: "Llega y lo revisas", d: "Si está bien, confirmas y se paga" },
];
const BPasos: React.FC = () => {
  const f = useCurrentFrame();
  const cada = s(1.9), act = Math.min(2, Math.floor(Math.max(0, f - 6) / cada));
  return (
    <Marca>
      <Titular y={240} size={84} en={0} lineas={[{ t: "Sin juntarse.", oro: true }, { t: "Sin adelantar a ciegas." }]} />
      <div style={{ position: "absolute", left: 118, top: 560, width: 10, height: interpolate(f, [6, 6 + 2 * cada + 10], [0, 580], limite), background: ORO, borderRadius: 5, marginLeft: 70 }} />
      {PASOS.map((p, i) => {
        const k = rebote(f, 6 + i * cada), on = i === act;
        return (
          <div key={i} style={{ position: "absolute", left: 110, right: 110, top: 480 + i * 300, height: 240, borderRadius: 46, background: C.blanco, color: C.tinta, display: "flex", alignItems: "center", gap: 34, padding: "0 40px",
            transform: `translateX(${(1 - k) * (i % 2 ? 1000 : -1000)}px) scale(${on ? 1.03 : 0.98})`, boxShadow: on ? `0 0 0 8px ${ORO}, 0 26px 60px rgba(0,0,0,0.4)` : "0 16px 40px rgba(0,0,0,0.25)" }}>
            <div style={{ fontSize: 112, lineHeight: 1 }}>{p.e}</div>
            <div><div style={{ fontSize: 58, fontWeight: 800, letterSpacing: "-0.03em" }}>{p.t}</div><div style={{ marginTop: 8, fontSize: 37, fontWeight: 600, lineHeight: 1.2, color: "#4A5068" }}>{p.d}</div></div>
          </div>
        );
      })}
      <Sfx nombre="candado" en={6} vol={0.8} /><Sfx nombre="caja" en={6 + cada} vol={0.7} /><Sfx nombre="pop_agudo" en={6 + 2 * cada} vol={0.8} />
    </Marca>
  );
};
export const CansadoDelMetro: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("sfx/musica_ritmo.wav")} volume={(f) => interpolate(f, [B[0] + B[1] - 5, B[0] + B[1] + 5, DURACION_METRO - 24, DURACION_METRO], [0.2, 0.42, 0.42, 0], limite)} />
    <Cadena escenas={[[B[0], <BGancho />], [B[1], <BMolestias />], [B[2], <BGiro />], [B[3], <BPasos />], [B[4], <Cierre frase={<>Compra y vende<br />sin juntarte</>} />]]} />
  </AbsoluteFill>
);
