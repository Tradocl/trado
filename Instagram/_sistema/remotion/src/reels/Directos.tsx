import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, DEGRADADO, FUENTE, rebote, s, suave } from "../marca";
import { Confeti, Destello, Rayos, Sfx } from "../piezas/efectos";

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

// ================= Versiones 2: inicio con impacto (cortes al golpe, música propia desde el cuadro 0) =================
// Los cuadros de acá calzan con scripts/recursos/impacto.py: si cambia uno, cambia el otro.

/** Encuadre sobre la toma: deja el punto (x,y) del video en (540,cy), ampliado `z`, con empujón de cámara al entrar */
const Plano: React.FC<{ v: string; desde: number; x: number; y: number; z: number; cy: number; dur: number; vel?: number; filtro?: string; tiembla?: number }> = ({ v, desde, x, y, z, cy, dur, vel = 1, filtro, tiembla = 0 }) => {
  const f = useCurrentFrame();
  const g = Math.max(0, 1 - f / 8), zz = z * (1 + 0.3 * g * g + 0.07 * (f / dur));
  const m = 24 * g + tiembla;
  const tx = Math.min(-m, Math.max(1080 - 1080 * zz + m, 540 - x * zz)) + m * Math.sin(f * 2.9);
  const ty = Math.min(-m, Math.max(1920 - 1920 * zz + m, cy - y * zz)) + m * Math.cos(f * 2.3);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <OffthreadVideo muted src={toma(v)} trimBefore={s(desde)} playbackRate={vel} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${zz})`, filter: `contrast(1.12) saturate(1.1) blur(${dur > 6 && f > 0 ? g * 6 : 0}px) ${filtro ?? ""}` }} />
    </AbsoluteFill>
  );
};
const Sombra: React.FC<{ abajo?: boolean }> = ({ abajo }) => (
  <AbsoluteFill style={{ background: abajo ? "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, transparent 35%, rgba(0,0,0,0.75) 72%, rgba(0,0,0,0.6) 100%)" : "linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.4) 36%, transparent 52%, rgba(0,0,0,0.5) 100%)" }} />
);

// --- A2
const TA = 168, STOP = 60;
const A2 = [TA, STOP, s(4.6), s(5.2), s(3.7), s(3.6)];
export const DURACION_ABRELA2 = suma(A2);
const RAFAGA = [
  { desde: 0.7, x: 200, y: 290, z: 2.6, cy: 800 }, { desde: 3.2, x: 880, y: 380, z: 2.2, cy: 800 },
  { desde: 4.2, x: 330, y: 960, z: 2, cy: 860 }, { desde: 2.2, x: 90, y: 230, z: 3, cy: 800 },
];
const A2Tension: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = Math.max(0, Math.sin(f / (f < 100 ? 4.6 : 2.9))) ** 3;
  const btn = rebote(f, 124), acerca = interpolate(f, [130, 166], [0, 1], limite);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={33}><Plano v="trato_limpio" desde={0.5} x={234} y={290} z={2.1} cy={620} dur={33} /></Sequence>
      <Sequence from={33} durationInFrames={36}><Plano v="trato_limpio" desde={2.4} x={860} y={370} z={1.9} cy={640} dur={36} /></Sequence>
      <Sequence from={69} durationInFrames={31}><Plano v="trato_limpio" desde={1.6} x={420} y={1010} z={2} cy={700} dur={31} /></Sequence>
      {RAFAGA.map((r, i) => <Sequence key={i} from={100 + i * 6} durationInFrames={6}><Plano v="trato_limpio" {...r} dur={6} /></Sequence>)}
      <Sequence from={124} durationInFrames={44}><Plano v="trato_limpio" desde={3.5} x={480} y={960} z={1.25} cy={760} dur={44} tiembla={6} /></Sequence>
      <Sombra abajo />
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${260 + 160 * pulso}px rgba(190,15,25,${interpolate(f, [0, 60, 168], [0.25, 0.45, 0.85], limite) * (0.5 + 0.5 * pulso)})` }} />
      <Titular y={1070} size={124} hasta={33} lineas={[{ t: "“Transfiéreme" }, { t: "y es tuyo”", oro: true }]} />
      <Titular y={1070} size={124} en={33} cada={6} hasta={69} lineas={[{ t: "“Apúrate, que" }, { t: "me tengo que ir”", oro: true }]} />
      <Titular y={1070} size={124} en={69} cada={6} hasta={100} lineas={[{ t: "“Tranqui, viene" }, { t: "sellada”", oro: true }]} />
      {f >= 124 && (
        <div style={{ position: "absolute", left: 110, right: 110, top: 1050, fontFamily: FUENTE, fontWeight: 800, textAlign: "center", transform: `scale(${btn}) translate(${3 * Math.sin(f * 2.7)}px, 0)` }}>
          <div style={{ fontSize: 150, color: C.blanco, letterSpacing: "-0.04em", lineHeight: 1.1, textShadow: "0 6px 30px #000" }}>$420.000</div>
          <div style={{ marginTop: 14, background: ROJO, color: C.blanco, borderRadius: 44, padding: "34px 0", fontSize: 68, boxShadow: `0 0 0 ${10 + 14 * pulso}px rgba(229,72,77,0.35)` }}>Transferir</div>
        </div>
      )}
      {f >= 128 && <div style={{ position: "absolute", left: 590, top: 1640 - 250 * acerca + 6 * Math.sin(f * 1.9), fontSize: 210, lineHeight: 1 }}>👆</div>}
      <Recreada />
    </AbsoluteFill>
  );
};
const A2Stop: React.FC = () => {
  const f = useCurrentFrame();
  const t = f < 10 ? 0 : (Math.max(0, 1 - (f - 10) / 14) + 0.6 * Math.max(0, f < 22 ? 0 : 1 - (f - 22) / 10)) * 30;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.1 + f * 0.002}) translate(${t * Math.sin(f * 3)}px, ${t * Math.cos(f * 2.3)}px)` }}>
        <OffthreadVideo muted src={toma("trato_limpio")} trimBefore={s(4.9)} playbackRate={0.03} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `grayscale(1) brightness(${f < 10 ? 0.6 : 0.34})` }} />
      </AbsoluteFill>
      <Titular y={620} size={164} en={10} hasta={undefined} lineas={[{ t: "¿Y si no" }]} />
      <Titular y={800} size={176} en={22} lineas={[{ t: "es un celu?", oro: true }]} />
      <Destello en={10} fuerza={0.6} />
      <Sfx nombre="tachon" en={0} vol={0.5} />
    </AbsoluteFill>
  );
};
export const AbrelaPrimero2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("sfx/pista_trato.wav")} volume={(f) => interpolate(f, [TA + STOP, TA + STOP + 20], [0.95, 0.72], limite)} />
    <Cadena escenas={[[A2[0], <A2Tension />], [A2[1], <A2Stop />], [A2[2], <APago />], [A2[3], <ACaja />], [A2[4], <AReporta />], [A2[5], <Cierre frase={<>Primero revisas.<br />Después se libera.</>} />]]} />
  </AbsoluteFill>
);

// --- B2
// El mensaje es el miedo a la estafa al juntarse; Trado sirve en persona o por envío (producto_persona / producto_envio)
const B2 = [90, 90, 150, 60, s(7.2), s(3.6)];
const MIEDOS = [{ e: "💵", a: "Andar con", b: "efectivo", z: 160 }, { e: "💸", a: "Que la transferencia", b: "sea falsa", z: 100 }];
export const DURACION_METRO2 = suma(B2);
const B2Gancho: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={15}><Plano v="metro_limpio" desde={2.2} x={540} y={900} z={1.05} cy={960} dur={15} /></Sequence>
    <Sequence from={15} durationInFrames={30}><Plano v="metro_limpio" desde={2.6} x={540} y={900} z={1.6} cy={1060} dur={30} /></Sequence>
    <Sequence from={45} durationInFrames={45}><Plano v="metro_limpio" desde={0.9} x={540} y={900} z={1.15} cy={1000} dur={45} vel={1.8} /></Sequence>
    <Sombra />
    <Titular y={225} size={102} lineas={[{ t: "¿Cansado de" }, { t: "juntarte con miedo" }]} />
    <Titular y={448} size={150} en={15} lineas={[{ t: "en el metro?", oro: true }]} />
    <Titular y={634} size={64} en={45} lineas={[{ t: "Para comprar o para vender" }]} />
    <Destello en={15} fuerza={0.45} />
    <Recreada />
  </AbsoluteFill>
);
const B2Molestias: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {MIEDOS.map((m, i) => (
        <Sequence key={i} from={i * 45} durationInFrames={45}>
          <Plano v="metro_limpio" desde={i ? 3 : 0.3} x={540} y={i ? 1330 : 900} z={i ? 1.7 : 1.4} cy={960} dur={45} vel={1.6} filtro="grayscale(0.6) brightness(0.45)" />
        </Sequence>
      ))}
      {MIEDOS.map((m, i) => {
        const k = rebote(f, i * 45);
        return f >= i * 45 && f < i * 45 + 45 && (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontSize: 280, lineHeight: 1, transform: `scale(${k}) rotate(${(1 - k) * -40 + 7 * Math.sin(f * 0.9)}deg)` }}>{m.e}</div>
            <Titular y={790} size={m.z} en={i * 45} cada={5} lineas={[{ t: m.a }, { t: m.b, oro: true }]} />
          </React.Fragment>
        );
      })}
      <Destello en={0} fuerza={0.4} /><Destello en={45} fuerza={0.4} />
    </AbsoluteFill>
  );
};
/** La espera: corre el reloj y al final va a llegar otra persona */
const EXCUSAS = [{ en: 4, t: "Voy llegando 🙌" }, { en: 26, t: "5 min y estoy" }, { en: 48, t: "Ando de polera negra" }, { en: 72, t: "Al final va mi primo 😅" }];
const B2Espera: React.FC = () => {
  const f = useCurrentFrame();
  const min = Math.round(interpolate(f, [0, 70], [0, 47], limite)), fin = f >= 72;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Sequence durationInFrames={72}><Plano v="metro_limpio" desde={0.2} x={540} y={900} z={1.1} cy={1180} dur={72} vel={2} filtro="brightness(0.7)" /></Sequence>
      <Sequence from={72}><Plano v="metro_limpio" desde={4.2} x={540} y={930} z={1.75} cy={1260} dur={78} vel={0.35} filtro="grayscale(0.8) brightness(0.7)" /></Sequence>
      <Sombra />
      <div style={{ position: "absolute", left: 0, right: 0, top: 225, textAlign: "center", fontFamily: FUENTE, fontWeight: 800, fontSize: 210, lineHeight: 1, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: C.blanco, textShadow: "0 6px 40px #000", transform: `scale(${1 + 0.03 * Math.max(0, Math.sin(f * 0.84))})` }}>18:{String(min).padStart(2, "0")}</div>
      {EXCUSAS.map((e, i) => {
        const k = rebote(f, e.en), ult = i === 3;
        if (f < e.en || (fin && !ult)) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 100, top: ult ? 500 : 480 + i * 138, transformOrigin: "0 100%", transform: `scale(${k})`, background: C.blanco, color: C.tinta, borderRadius: "44px 44px 44px 10px", padding: "26px 42px", fontFamily: FUENTE, fontWeight: 700, fontSize: ult ? 72 : 56, letterSpacing: "-0.02em", whiteSpace: "nowrap", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>{e.t}</div>
        );
      })}
      {EXCUSAS.map((e, i) => <Sfx key={i} nombre="msg_recibido" en={e.en} vol={1} />)}
      <Titular y={660} size={124} en={98} lineas={[{ t: "¿Y quién llega?", oro: true }]} />
    </AbsoluteFill>
  );
};
const B2Giro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Marca>
      <Rayos en={0} x={540} y={760} r={760} />
      <Titular y={490} size={104} en={0} lineas={[{ t: "Júntate, pero" }, { t: "paga con", oro: true }]} />
      <Img src={staticFile("logos/trado blanco.svg")} style={{ position: "absolute", left: 240, top: 770, width: 600, transform: `scale(${rebote(f, 8)})` }} />
      <Destello en={0} fuerza={0.6} />
      <Sfx nombre="brillo" en={8} vol={0.7} />
    </Marca>
  );
};
const PASOS2 = [
  { e: "🔒", t: "Se paga en Trado", d: "La plata queda retenida" },
  { e: "🤝", t: "Se juntan, o va por envío", d: "Ustedes eligen cómo se entrega" },
  { e: "✅", t: "Revisas y confirmas", d: "Recién ahí se libera la plata" },
];
const B2Pasos: React.FC = () => {
  const f = useCurrentFrame();
  const cada = s(1.9), act = Math.min(2, Math.floor(Math.max(0, f - 6) / cada));
  return (
    <Marca>
      <Titular y={240} size={84} en={0} lineas={[{ t: "Sin efectivo encima." }, { t: "Sin pagos falsos.", oro: true }]} />
      <div style={{ position: "absolute", left: 188, top: 560, width: 10, height: interpolate(f, [6, 6 + 2 * cada + 10], [0, 580], limite), background: ORO, borderRadius: 5 }} />
      {PASOS2.map((p, i) => {
        const k = rebote(f, 6 + i * cada), on = i === act;
        return (
          <div key={i} style={{ position: "absolute", left: 90, right: 90, top: 480 + i * 300, height: 240, borderRadius: 46, background: C.blanco, color: C.tinta, display: "flex", alignItems: "center", gap: 30, padding: "0 36px",
            transform: `translateX(${(1 - k) * (i % 2 ? 1000 : -1000)}px) scale(${on ? 1.03 : 0.98})`, boxShadow: on ? `0 0 0 8px ${ORO}, 0 26px 60px rgba(0,0,0,0.4)` : "0 16px 40px rgba(0,0,0,0.25)" }}>
            <div style={{ fontSize: 112, lineHeight: 1 }}>{p.e}</div>
            <div><div style={{ fontSize: 54, fontWeight: 800, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>{p.t}</div><div style={{ marginTop: 8, fontSize: 40, fontWeight: 600, lineHeight: 1.2, color: "#4A5068" }}>{p.d}</div></div>
          </div>
        );
      })}
      <Sfx nombre="candado" en={6} vol={0.8} /><Sfx nombre="pop" en={6 + cada} vol={0.8} /><Sfx nombre="pop_agudo" en={6 + 2 * cada} vol={0.8} />
    </Marca>
  );
};
export const CansadoDelMetro2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("sfx/pista_metro.wav")} volume={(f) => interpolate(f, [375, 395], [0.95, 0.72], limite)} />
    <Cadena escenas={[[B2[0], <B2Gancho />], [B2[1], <B2Molestias />], [B2[2], <B2Espera />], [B2[3], <B2Giro />], [B2[4], <B2Pasos />], [B2[5], <Cierre frase={<>Compra y vende<br />sin miedo a la estafa</>} />]]} />
  </AbsoluteFill>
);

// --- B3: el problema dicho directo y la historia completa (problema → miedo → 3 pasos → cómo termina)
// Habla quien vende. En la sala los dos ven "Pago retenido en Trado" (Transaction.tsx), por eso lo sabe antes de juntarse.
const B3 = [120, 180, 75, 315, 105, 105];
export const DURACION_METRO3 = suma(B3);
const B3Gancho: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={20}><Plano v="metro_limpio" desde={2.2} x={540} y={900} z={1.05} cy={1000} dur={20} /></Sequence>
    <Sequence from={20} durationInFrames={40}><Plano v="metro_limpio" desde={2.6} x={540} y={900} z={1.6} cy={1100} dur={40} /></Sequence>
    <Sequence from={60} durationInFrames={60}><Plano v="metro_limpio" desde={0.9} x={540} y={900} z={1.15} cy={1080} dur={60} vel={1.6} /></Sequence>
    <Sombra />
    <Titular y={225} size={116} lineas={[{ t: "¿Cansado de" }, { t: "juntarte en" }]} />
    <Titular y={468} size={156} en={20} lineas={[{ t: "el metro", oro: true }]} />
    <Titular y={640} size={88} en={60} lineas={[{ t: "para vender algo?" }]} />
    <Destello en={20} fuerza={0.45} />
    <Recreada />
  </AbsoluteFill>
);
const PORQUES = [
  { a: "Vas con miedo", b: "a que te estafen", e: "😰", desde: 3, y: 900, z: 1.5 },
  { a: "No quieres andar", b: "con efectivo", e: "💵", desde: 0.4, y: 1330, z: 1.5 },
];
const B3Miedos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {PORQUES.map((m, i) => {
        const k = rebote(f, i * 60);
        return (
          <React.Fragment key={i}>
            <Sequence from={i * 60} durationInFrames={60}><Plano v="metro_limpio" desde={m.desde} x={540} y={m.y} z={m.z} cy={960} dur={60} filtro="grayscale(0.6) brightness(0.42)" /></Sequence>
            {f >= i * 60 && f < i * 60 + 60 && <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontSize: 280, lineHeight: 1, transform: `scale(${k}) rotate(${(1 - k) * -40 + 6 * Math.sin(f * 0.8)}deg)` }}>{m.e}</div>}
            <Titular y={790} size={122} en={i * 60} cada={5} hasta={i * 60 + 60} lineas={[{ t: m.a }, { t: m.b, oro: true }]} />
          </React.Fragment>
        );
      })}
      <Sequence from={120}><Plano v="metro_limpio" desde={4.2} x={540} y={930} z={1.75} cy={1260} dur={60} vel={0.35} filtro="grayscale(0.8) brightness(0.7)" /></Sequence>
      {f >= 120 && <Sombra />}
      <Titular y={240} size={122} en={124} lineas={[{ t: "Y no sabes" }, { t: "quién va a llegar", oro: true }]} />
      {f >= 136 && <div style={{ position: "absolute", left: 100, top: 550, transformOrigin: "0 100%", transform: `scale(${rebote(f, 136)})`, background: C.blanco, color: C.tinta, borderRadius: "44px 44px 44px 10px", padding: "26px 42px", fontFamily: FUENTE, fontWeight: 700, fontSize: 68, letterSpacing: "-0.02em", whiteSpace: "nowrap", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>Al final va mi primo 😅</div>}
      <Sfx nombre="msg_recibido" en={136} vol={1} />
      <Destello en={0} fuerza={0.35} /><Destello en={60} fuerza={0.35} />
    </AbsoluteFill>
  );
};
const B3Giro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Marca>
      <Rayos en={0} x={540} y={760} r={760} />
      <Titular y={500} size={120} en={0} lineas={[{ t: "Hazlo con", oro: true }]} />
      <Img src={staticFile("logos/trado blanco.svg")} style={{ position: "absolute", left: 220, top: 670, width: 640, transform: `scale(${rebote(f, 6)})` }} />
      <Titular y={930} size={84} en={22} lineas={[{ t: "y júntate tranquilo" }]} />
      <Destello en={0} fuerza={0.6} />
      <Sfx nombre="brillo" en={6} vol={0.7} />
    </Marca>
  );
};
const Candado: React.FC<{ abierto: boolean }> = ({ abierto }) => (
  <svg width={130} height={150} viewBox="0 0 130 150" style={{ overflow: "visible" }}>
    <path d="M33 70 V44 a32 32 0 0 1 64 0 V70" fill="none" stroke={abierto ? C.blanco : C.tinta} strokeWidth={15} strokeLinecap="round" transform={abierto ? "translate(0 -10) rotate(24 97 66)" : undefined} />
    <rect x="13" y="64" width="104" height="80" rx="18" fill={abierto ? C.blanco : C.tinta} />
    <circle cx="65" cy="98" r="10" fill={abierto ? C.azul : ORO} /><rect x="60" y="100" width="10" height="24" rx="5" fill={abierto ? C.azul : ORO} />
  </svg>
);
/** Una sola escena: la plata va a la bóveda, se juntan y se entrega, y la plata pasa a quien vende */
const ETAPAS = [
  { a: "Antes de juntarte,", b: "la plata ya está retenida", n: "Lo ves en Trado antes de salir" },
  { a: "Después se juntan", b: "y revisa el producto", n: "Sin efectivo. También sirve por envío" },
  { a: "Todo bien, confirma", b: "y se libera tu plata", n: "Recién cuando está todo en orden" },
];
const E3 = 105;
const B3Camino: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(2, Math.floor(f / E3)), e = ETAPAS[i];
  const mov = (a: number, b: number) => { const x = interpolate(f, [a, b], [0, 1], limite); return x * x * (3 - 2 * x); };
  const entra = mov(20, 44), junta = mov(E3 + 8, E3 + 32), entrega = mov(E3 + 44, E3 + 66), sale = mov(2 * E3 + 38, 2 * E3 + 62);
  const xc = 250 + 130 * junta, xv = 830 - 130 * junta, yP = 1030;
  const px = (xc + (540 - xc) * entra) + (xv - 540) * sale, py = (yP + (700 - yP) * entra) + (yP - 130 - 700) * sale;
  const cerrado = f >= 44 && f < 2 * E3 + 38;
  const persona = (x: number, emoji: string, nombre: string) => (
    <div style={{ position: "absolute", left: x - 130, top: yP - 20, width: 260, textAlign: "center" }}>
      <div style={{ width: 210, height: 210, margin: "0 auto", borderRadius: "50%", background: "rgba(255,255,255,0.16)", border: "6px solid rgba(255,255,255,0.55)", fontSize: 136, lineHeight: "200px" }}>{emoji}</div>
      <div style={{ marginTop: 12, fontSize: 42, fontWeight: 800 }}>{nombre}</div>
    </div>
  );
  return (
    <Marca>
      <div style={{ position: "absolute", left: 0, right: 0, top: 222, display: "flex", gap: 20, justifyContent: "center" }}>
        {[0, 1, 2].map((n) => <div key={n} style={{ width: 76, height: 76, borderRadius: "50%", background: n <= i ? ORO : "rgba(255,255,255,0.18)", color: n <= i ? C.tinta : C.blanco, fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${n === i ? 0.8 + 0.4 * rebote(f, n * E3) : 1})` }}>{n + 1}</div>)}
      </div>
      <Titular key={i} y={324} size={84} en={i * E3} cada={6} lineas={[{ t: e.a }, { t: e.b, oro: true }]} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M${xc} ${yP} L540 720`} stroke="rgba(255,255,255,0.35)" strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
        <path d={`M540 720 L${xv} ${yP}`} stroke="rgba(255,255,255,0.35)" strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 420, top: 570, width: 240, height: 240, borderRadius: "50%", background: cerrado ? ORO : "rgba(255,255,255,0.22)", boxShadow: cerrado ? `0 0 0 ${16 + 8 * Math.sin(f / 5)}px rgba(252,211,77,0.3)` : "none", fontSize: 130, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${cerrado ? 0.8 + 0.2 * rebote(f, 44) : 0.94})` }}><Candado abierto={!cerrado} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, textAlign: "center", fontSize: 40, fontWeight: 800, color: ORO, opacity: cerrado ? suave(f, 48) : 0 }}>Retenida en Trado</div>
      {persona(xc, "🙋", "Compra")}
      {persona(xv, "🧑", "Tú vendes")}
      <div style={{ position: "absolute", left: xv + (xc - xv) * entrega - 60 + 78 * (1 - 2 * entrega), top: yP + 80 - 70 * Math.sin(Math.PI * entrega), fontSize: 112, lineHeight: 1 }}>🎮</div>
      <div style={{ position: "absolute", left: px - 150, top: py + (entra === 1 && sale === 0 ? 110 : 110 * entra * (1 - sale)), width: 300, textAlign: "center", background: C.blanco, color: C.azul, borderRadius: 999, padding: "14px 0", fontSize: 54, fontWeight: 800, letterSpacing: "-0.03em", boxShadow: "0 16px 40px rgba(0,0,0,0.4)" }}>$120.000</div>
      {f >= 2 * E3 + 18 && <div style={{ position: "absolute", left: xc + 40, top: yP - 60, fontSize: 100, lineHeight: 1, transform: `scale(${rebote(f, 2 * E3 + 18)})` }}>✅</div>}
      <div key={`n${i}`} style={{ position: "absolute", left: 90, right: 90, top: 1345, textAlign: "center", fontSize: 48, fontWeight: 700, lineHeight: 1.2, whiteSpace: "nowrap", opacity: suave(f, i * E3 + 26) }}>{e.n}</div>
      <Confeti en={2 * E3 + 62} x={xv} y={yP - 40} n={50} />
      <Sfx nombre="whoosh_sube" en={18} vol={0.5} /><Sfx nombre="candado" en={44} vol={1} />
      <Sfx nombre="pop" en={E3 + 28} vol={0.7} /><Sfx nombre="caja" en={E3 + 60} vol={0.6} />
      <Sfx nombre="pop_agudo" en={2 * E3 + 18} vol={0.9} /><Sfx nombre="brillo" en={2 * E3 + 60} vol={0.9} />
    </Marca>
  );
};
const B3Final: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Marca>
      <Titular y={250} size={104} en={0} lineas={[{ t: "¿Cómo termina?" }]} />
      {[{ e: "🎮", a: "Quien compra,", b: "con lo que quería", en: 14 }, { e: "💰", a: "Tú, con tu plata", b: "y sin andar con miedo", en: 44 }].map((x, i) => (
        <div key={i} style={{ position: "absolute", left: 90, right: 90, top: 480 + i * 400, height: 340, borderRadius: 60, background: i ? ORO : C.blanco, color: C.tinta, display: "flex", alignItems: "center", gap: 36, padding: "0 48px", boxShadow: "0 30px 70px rgba(0,0,0,0.35)", transform: `translateX(${(1 - rebote(f, x.en)) * (i ? 1100 : -1100)}px)` }}>
          <div style={{ fontSize: 180, lineHeight: 1 }}>{x.e}</div>
          <div style={{ fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }}><div style={{ fontSize: 66, whiteSpace: "nowrap" }}>{x.a}</div><div style={{ fontSize: 48, marginTop: 10 }}>{x.b}</div></div>
        </div>
      ))}
      <Sfx nombre="pop" en={14} vol={0.8} /><Sfx nombre="brillo" en={44} vol={0.7} />
    </Marca>
  );
};
export const CansadoDelMetro3: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("sfx/pista_metro3.wav")} volume={(f) => interpolate(f, [345, 375], [0.95, 0.65], limite)} />
    <Cadena escenas={[[B3[0], <B3Gancho />], [B3[1], <B3Miedos />], [B3[2], <B3Giro />], [B3[3], <B3Camino />], [B3[4], <B3Final />], [B3[5], <Cierre frase={<>Compra y vende<br />sin miedo a la estafa</>} />]]} />
  </AbsoluteFill>
);
