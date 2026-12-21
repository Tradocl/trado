import React from "react";
import { AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FUENTE, rebote, s, suave } from "../marca";
import { Confeti, Destello, Rayos, Sfx } from "../piezas/efectos";

// Anuncios de Navidad (Meta), uno por público, ~21 s, 100 % animados y con música propia
// (scripts/recursos/navidad.py):
//   NavidadInstagram    el que compra regalos en tiendas de Instagram
//   NavidadSegundaMano  el que regala algo usado comprado por Marketplace
//   NavidadVendedores   el que vende por Instagram y pierde ventas por desconfianza
// Todo lo que se dice de Trado sale de cómo funciona hoy. "Tu primera sala sin comisión" es
// PRIMERA_SALA_GRATIS_HASTA en src/lib/utils.ts. Tiendas, clientes y precios son inventados.

const DORADO = "#FCD34D";
const ROJO = "#E5484D";
const FONDO = "radial-gradient(120% 75% at 50% 0%, #4B35D6 0%, #1E2470 48%, #0F1424 100%)";
const MARCA = "linear-gradient(135deg, #2230C2 0%, #4B35D6 55%, #7C3AED 100%)";
const COMPAS = s(0.5); // un tiempo a 120 BPM, igual que la música

// ---------- ambiente ----------

const Bokeh: React.FC = () => {
  const f = useCurrentFrame();
  const colores = [DORADO, ROJO, "#A78BFA", "#FFFFFF", "#7C9CFF"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 16 }, (_, i) => {
        const r = (k: string) => random(`b${i}${k}`);
        const d = 90 + r("d") * 200;
        const x = r("x") * 1080 + Math.sin((f + i * 40) / 70) * 40;
        const y = r("y") * 1920 + Math.cos((f + i * 30) / 90) * 50;
        const brillo = 0.18 + 0.12 * Math.sin((f + i * 17) / 20);
        return <div key={i} style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", background: colores[i % colores.length], opacity: brillo, filter: "blur(28px)" }} />;
      })}
    </AbsoluteFill>
  );
};

const Nieve: React.FC<{ cuantos?: number }> = ({ cuantos = 55 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: cuantos }, (_, i) => {
        const x = random(`x${i}`) * 1080, v = 1.4 + random(`v${i}`) * 2.8, t = 6 + random(`t${i}`) * 12;
        const y = ((f * v + random(`y${i}`) * 2100) % 2100) - 100;
        return <div key={i} style={{ position: "absolute", left: x + Math.sin((f + i * 13) / 26) * 18, top: y, width: t, height: t, borderRadius: "50%", background: "rgba(255,255,255,0.85)" }} />;
      })}
    </AbsoluteFill>
  );
};

const Escena: React.FC<{ children: React.ReactNode; fondo?: string; nieve?: boolean }> = ({ children, fondo = FONDO, nieve = true }) => (
  <AbsoluteFill style={{ background: fondo, fontFamily: FUENTE, color: C.blanco, overflow: "hidden" }}>
    <Bokeh />
    {nieve && <Nieve />}
    {children}
  </AbsoluteFill>
);

// ---------- texto ----------

type Pal = { t: string; color?: string; size?: number; br?: boolean };
/** Palabras que golpean una por una, al ritmo */
const Golpe: React.FC<{ palabras: Pal[]; en: number; y: number; cada?: number; size?: number }> = ({ palabras, en, y, cada = 6, size = 110 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, textAlign: "center", lineHeight: 1.02 }}>
      {palabras.map((p, i) => {
        const t = en + i * cada;
        if (f < t) return p.br ? <br key={i} /> : null;
        const k = rebote(f, t);
        return (
          <React.Fragment key={i}>
            <span style={{ display: "inline-block", fontWeight: 800, letterSpacing: "-0.04em", fontSize: p.size ?? size, color: p.color ?? C.blanco, margin: "0 0.12em",
              transform: `scale(${1 + 1.1 * (1 - k)}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, opacity: Math.min(1, k * 2), textShadow: "0 10px 34px rgba(0,0,0,0.45)" }}>{p.t}</span>
            {p.br && <br />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Linea: React.FC<{ en: number; y: number; size?: number; color?: string; children: React.ReactNode; hasta?: number; fondo?: string; colorTexto?: string }> = ({ en, y, size = 58, color = C.blanco, children, hasta, fondo, colorTexto }) => {
  const f = useCurrentFrame();
  if (f < en || (hasta !== undefined && f >= hasta)) return null;
  const k = rebote(f, en);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ fontWeight: 800, fontSize: size, lineHeight: 1.15, textAlign: "center", color: colorTexto ?? color, background: fondo, padding: fondo ? "16px 34px" : 0, borderRadius: 30,
        boxShadow: fondo ? "0 18px 40px rgba(0,0,0,0.35)" : undefined, textShadow: fondo ? undefined : "0 8px 26px rgba(0,0,0,0.45)",
        transform: `translateY(${(1 - k) * 50}px)`, opacity: Math.min(1, k * 2) }}>{children}</div>
    </div>
  );
};

// ---------- objetos ----------

/** Regalo dibujado: cae con rebote y, si `abre` está, se le salta la tapa */
const Regalo: React.FC<{ x: number; y: number; size?: number; color?: string; cinta?: string; cae?: number; abre?: number; etiqueta?: boolean; vuelo?: number }> = ({ x, y, size = 260, color = ROJO, cinta = DORADO, cae = 0, abre, etiqueta, vuelo = 140 }) => {
  const f = useCurrentFrame();
  if (f < cae) return null;
  const k = rebote(f, cae);
  const caida = (1 - k) * -900;
  const a = abre === undefined ? 0 : interpolate(f, [abre, abre + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 });
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + caida, overflow: "visible", filter: "drop-shadow(0 26px 30px rgba(0,0,0,0.45))" }}>
      <rect x="22" y="86" width="156" height="104" rx="10" fill={color} />
      <rect x="22" y="86" width="156" height="104" rx="10" fill="url(#brillo)" opacity="0.25" />
      <rect x="92" y="86" width="16" height="104" fill={cinta} />
      <g transform={`translate(${a * 60} ${-a * vuelo}) rotate(${a * 28} 100 70)`}>
        <rect x="12" y="56" width="176" height="36" rx="8" fill={color} stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
        <rect x="92" y="56" width="16" height="36" fill={cinta} />
        <ellipse cx="78" cy="48" rx="26" ry="16" fill={cinta} transform="rotate(-22 78 48)" />
        <ellipse cx="122" cy="48" rx="26" ry="16" fill={cinta} transform="rotate(22 122 48)" />
        <circle cx="100" cy="54" r="11" fill={cinta} />
      </g>
      {etiqueta && (
        <g transform="translate(138 118) rotate(-12)">
          <rect x="0" y="0" width="78" height="34" rx="8" fill="#FFFFFF" />
          <text x="39" y="24" textAnchor="middle" fontFamily={FUENTE} fontWeight="800" fontSize="20" fill={C.azul}>trado</text>
        </g>
      )}
      <defs><linearGradient id="brillo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient></defs>
    </svg>
  );
};

/** Candado dorado de "protegido" */
const Candado: React.FC<{ x: number; y: number; en: number; size?: number }> = ({ x, y, en, size = 150 }) => {
  const f = useCurrentFrame();
  if (f < en) return null;
  const k = rebote(f, en);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: DORADO, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.55, boxShadow: `0 0 0 ${10 + 8 * Math.sin(f / 5)}px rgba(252,211,77,0.3), 0 20px 40px rgba(0,0,0,0.35)`, transform: `scale(${k}) rotate(${(1 - k) * -40}deg)` }}>🔒</div>
  );
};

/** Celular con una tienda de Instagram genérica (no copia la interfaz de la app) */
const PRODUCTOS = [
  { e: "👜", p: "$34.990", fondo: "#FFE1E1" }, { e: "⌚", p: "$49.990", fondo: "#E3E8FF" }, { e: "🎧", p: "$29.990", fondo: "#E8F4FF" },
  { e: "👟", p: "$39.990", fondo: "#FFEBD9" }, { e: "🧸", p: "$15.990", fondo: "#FFF4D6" }, { e: "💍", p: "$24.990", fondo: "#F1E6FF" },
  { e: "🕶️", p: "$19.990", fondo: "#E6F0F2" }, { e: "🎮", p: "$59.990", fondo: "#E3E8FF" }, { e: "🧴", p: "$22.990", fondo: "#FFE9F2" },
];
const Telefono: React.FC<{ y: number; corazon: number }> = ({ y, corazon }) => {
  const f = useCurrentFrame();
  const k = rebote(f, 0);
  const scroll = interpolate(f, [8, s(2.6)], [0, 330], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 });
  const kc = f >= corazon ? rebote(f, corazon) : 0;
  return (
    <div style={{ position: "absolute", left: 250, top: y, width: 580, height: 1000, borderRadius: 76, background: "#0B0E1A", padding: 18, boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
      transform: `translateY(${(1 - k) * 900}px) rotate(${(1 - k) * 8 - 2}deg)` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 60, background: C.blanco, overflow: "hidden", position: "relative", color: C.tinta }}>
        <div style={{ padding: "54px 30px 18px", display: "flex", alignItems: "center", gap: 18, borderBottom: "2px solid #EEF0F6" }}>
          <div style={{ width: 92, height: 92, borderRadius: "50%", background: `conic-gradient(${DORADO}, ${ROJO}, #7C3AED, ${DORADO})`, padding: 5 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#FFF4E0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 46 }}>🎁</div>
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 800 }}>regalitos.store</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: "#6E7487" }}>Envíos a todo Chile 🚚</div>
          </div>
        </div>
        <div style={{ transform: `translateY(${-scroll}px)`, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, padding: 6 }}>
          {[...PRODUCTOS, ...PRODUCTOS].map((pr, i) => (
            <div key={i} style={{ aspectRatio: "1", background: pr.fondo, borderRadius: 14, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 92 }}>
              {pr.e}
              <span style={{ position: "absolute", left: 8, bottom: 8, fontSize: 20, fontWeight: 800, background: C.blanco, borderRadius: 999, padding: "3px 10px" }}>{pr.p}</span>
              {i === 10 && kc > 0 && <span style={{ position: "absolute", fontSize: 120, transform: `scale(${kc * (1 + 0.3 * Math.max(0, 1 - (f - corazon) / 10))})`, opacity: Math.max(0, 1 - (f - corazon - 14) / 12) }}>❤️</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/** Sacudón + interferencia roja/celeste para el momento de la estafa */
const Interferencia: React.FC<{ en: number; dur?: number; children: React.ReactNode }> = ({ en, dur = 14, children }) => {
  const f = useCurrentFrame();
  const on = f >= en && f < en + dur;
  const fz = on ? (1 - (f - en) / dur) : 0;
  const dx = fz * 24 * Math.sin(f * 3.1), dy = fz * 14 * Math.cos(f * 2.3);
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>
      {on && <AbsoluteFill style={{ transform: `translate(${fz * 16}px, 0)`, opacity: 0.55, mixBlendMode: "screen", filter: "hue-rotate(-60deg) saturate(3)" }}>{children}</AbsoluteFill>}
      {children}
      {on && <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(229,72,77,${0.18 * fz}) 0 6px, transparent 6px 14px)` }} />}
    </AbsoluteFill>
  );
};

/** Lista de beneficios con check dorado, uno tras otro */
const Beneficios: React.FC<{ y: number; items: string[]; en: number; cada?: number }> = ({ y, items, en, cada = s(0.75) }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: y, display: "flex", flexDirection: "column", gap: 22 }}>
      {items.map((it, i) => {
        const t = en + i * cada;
        if (f < t) return null;
        const k = rebote(f, t);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, background: "rgba(255,255,255,0.96)", color: C.tinta, borderRadius: 30, padding: "22px 28px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.3)", transform: `translateX(${(1 - k) * 700}px)`, fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>
            <span style={{ width: 62, height: 62, flex: "none", borderRadius: "50%", background: DORADO, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, color: C.tinta }}>✓</span>
            {it}
          </div>
        );
      })}
    </div>
  );
};

type Estado = "creada" | "retenido" | "liberado";
const ESTADO: Record<Estado, { texto: string; fondo: string; color: string }> = {
  creada: { texto: "Esperando el pago", fondo: "#EEF0F7", color: "#5B6075" },
  retenido: { texto: "🔒 Pago retenido", fondo: C.azul, color: C.blanco },
  liberado: { texto: "✓ Pago liberado", fondo: C.violeta, color: C.blanco },
};
const Sala: React.FC<{ y: number; titulo: string; monto: string; estados: [number, Estado][]; en?: number; x?: number; ancho?: number }> = ({ y, titulo, monto, estados, en = 0, x = 150, ancho = 780 }) => {
  const f = useCurrentFrame();
  if (f < en) return null;
  let e: Estado = estados[0][1], desde = estados[0][0];
  for (const [t, est] of estados) if (f >= t) { e = est; desde = t; }
  const k = rebote(f, en), pulso = rebote(f, desde);
  return (
    <div style={{ position: "absolute", left: x, width: ancho, top: y, background: C.blanco, borderRadius: 40, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", transform: `scale(${k})` }}>
      <div style={{ background: MARCA, padding: "18px 30px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <img src={staticFile("logos/trado blanco.svg")} style={{ height: 40 }} />
        <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: "0.12em", color: "rgba(255,255,255,0.85)" }}>SALA PROTEGIDA</span>
      </div>
      <div style={{ padding: "20px 30px 28px", color: C.tinta }}>
        <div style={{ fontSize: 32, fontWeight: 700, color: "#5B6075" }}>{titulo}</div>
        <div style={{ fontSize: 68, fontWeight: 800, letterSpacing: "-0.03em" }}>{monto}</div>
        <div style={{ marginTop: 12, borderRadius: 20, padding: "14px 18px", textAlign: "center", fontSize: 36, fontWeight: 800, background: ESTADO[e].fondo, color: ESTADO[e].color, transform: `scale(${0.85 + 0.15 * pulso})` }}>{ESTADO[e].texto}</div>
      </div>
    </div>
  );
};

/** Cierre: regalo con la etiqueta de trado, botón que late y brillo que lo cruza */
const Cierre: React.FC<{ frase: React.ReactNode }> = ({ frase }) => {
  const f = useCurrentFrame();
  const late = 1 + 0.045 * Math.sin(f / 4);
  const brillo = interpolate(f % 40, [0, 40], [-120, 220]);
  return (
    <Escena fondo={MARCA}>
      <Rayos en={0} x={540} y={560} r={560} />
      <Regalo x={540} y={560} size={330} cae={0} color={ROJO} etiqueta />
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center" }}>
        <img src={staticFile("logos/trado blanco.svg")} style={{ height: 120, transform: `scale(${rebote(f, 6)})` }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 920, textAlign: "center", fontSize: 70, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.03em", opacity: suave(f, 10), textShadow: "0 8px 26px rgba(0,0,0,0.35)" }}>{frase}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1160, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", overflow: "hidden", background: DORADO, color: C.tinta, fontSize: 58, fontWeight: 800, borderRadius: 999, padding: "24px 62px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.35)", transform: `scale(${rebote(f, 16) * late})` }}>
          Regístrate gratis 👉
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${brillo}%`, width: "30%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)", transform: "skewX(-20deg)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1320, textAlign: "center", fontSize: 40, fontWeight: 700, opacity: suave(f, 26) }}>trado.cl · 🎁 tu primera sala sin comisión</div>
      <Confeti en={4} x={540} y={560} n={90} semilla="cierre" />
      <Sfx nombre="campanas" en={0} vol={0.7} />
      <Sfx nombre="pop_agudo" en={6} vol={0.6} />
      <Sfx nombre="brillo" en={16} vol={0.6} />
    </Escena>
  );
};

const Musica: React.FC = () => <Audio src={staticFile("sfx/musica_navidad.wav")} volume={0.36} />;

/** Encadena escenas [duración, contenido] */
const Cadena: React.FC<{ escenas: [number, React.ReactNode][] }> = ({ escenas }) => {
  let t = 0;
  return (
    <>
      {escenas.map(([d, c], i) => { const from = t; t += d; return <Sequence key={i} from={from} durationInFrames={d}>{c}</Sequence>; })}
    </>
  );
};

/** Etiqueta "POV" arriba, para los ganchos en primera persona */
const Pov: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center" }}>
      <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: "0.14em", color: C.tinta, background: DORADO, borderRadius: 999, padding: "10px 30px", transform: `scale(${rebote(f, 0)})` }}>POV 🎄</div>
    </div>
  );
};

/** Palabra gigante que se clava con sacudón (el remate del gancho) */
const Remate: React.FC<{ en: number; y: number; texto: string; size?: number; color?: string }> = ({ en, y, texto, size = 230, color = DORADO }) => {
  const f = useCurrentFrame();
  if (f < en) return null;
  const k = rebote(f, en);
  const tiembla = f < en + 10 ? (1 - (f - en) / 10) * 14 : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontSize: size, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1, color,
      transform: `scale(${1 + 1.4 * (1 - k)}) translate(${tiembla * Math.sin(f * 3)}px, ${tiembla * Math.cos(f * 2.4)}px) rotate(-4deg)`, opacity: Math.min(1, k * 2),
      textShadow: "0 14px 40px rgba(0,0,0,0.55), 0 0 60px rgba(252,211,77,0.35)" }}>{texto}</div>
  );
};

/** "Rebobinar": líneas que barren rápido y el texto del salto atrás */
const Rebobina: React.FC<{ texto: string }> = ({ texto }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0F1424", fontFamily: FUENTE, color: C.blanco, overflow: "hidden" }}>
      {Array.from({ length: 22 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: ((i * 137 - f * 90) % 1400) - 200, top: i * 88, width: 300 + (i % 4) * 120, height: 10, borderRadius: 5, background: i % 3 ? "rgba(255,255,255,0.25)" : "rgba(252,211,77,0.45)" }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontSize: 96, fontWeight: 800, letterSpacing: "-0.03em", transform: `scale(${rebote(f, 0)})` }}>{texto}</div>
      <Sfx nombre="whoosh_baja" en={0} vol={0.7} />
    </AbsoluteFill>
  );
};

// ================= Anuncio 1: el que compra en tiendas de Instagram =================

const A1: [number, number, number, number, number] = [s(3.4), s(0.9), s(5.4), s(6.8), s(4)];
export const DURACION_INSTAGRAM = A1.reduce((a, b) => a + b, 0);

const A1Gancho: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Interferencia en={s(1.3)} dur={16}>
      <Escena>
        <Pov />
        <Golpe en={0} y={350} cada={3} size={72} palabras={[{ t: "Abriste" }, { t: "el" }, { t: "regalo", br: true }, { t: "que" }, { t: "compraste" }, { t: "por", br: true }, { t: "Instagram…" }]} />
        <Regalo x={540} y={980} size={420} cae={0} color={ROJO} abre={s(1.3)} vuelo={45} />
        {f >= s(1.4) && <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontSize: 170, transform: `scale(${rebote(f, s(1.4))})` }}>💨</div>}
        <Remate en={s(1.5)} y={1160} texto="VACÍO" />
        <Sfx nombre="golpe" en={0} vol={0.7} /><Sfx nombre="whoosh_baja" en={2} vol={0.5} />
        <Sfx nombre="caja" en={s(1.3)} vol={0.8} /><Sfx nombre="fracaso" en={s(1.5)} vol={0.8} /><Sfx nombre="golpe" en={s(1.5)} vol={0.9} />
        <Destello en={s(1.5)} fuerza={0.45} />
      </Escena>
    </Interferencia>
  );
};
const A1Tienda: React.FC = () => (
  <Escena nieve={false}>
    <Linea en={0} y={250} size={58}>Lo encontraste en Instagram 😍</Linea>
    <Telefono y={380} corazon={s(1.7)} />
    <Linea en={s(2.1)} hasta={s(4)} y={1310} size={54} fondo={C.blanco} colorTexto={C.tinta}>Tienda nueva · solo transferencia</Linea>
    <Linea en={s(4)} y={1310} size={58} fondo={DORADO} colorTexto={C.tinta}>…y le transferiste 💸</Linea>
    <Sfx nombre="whoosh_sube" en={0} vol={0.6} /><Sfx nombre="pop_agudo" en={s(1.7)} vol={0.7} /><Sfx nombre="pop" en={s(2.1)} vol={0.5} /><Sfx nombre="golpe" en={s(4)} vol={0.6} />
  </Escena>
);
const A1Trado: React.FC = () => (
  <Escena>
    <Rayos en={0} x={540} y={540} r={460} />
    <Regalo x={540} y={540} size={300} cae={0} color={ROJO} etiqueta />
    <Candado x={680} y={640} en={8} size={130} />
    <Golpe en={6} y={760} cada={5} size={80} palabras={[{ t: "Si" }, { t: "pagabas" }, { t: "con" }, { t: "Trado,", color: DORADO, br: true }, { t: "la" }, { t: "plata" }, { t: "esperaba" }, { t: "al" }, { t: "regalo." }]} />
    <Beneficios y={1010} en={s(1.5)} items={["Pagas, pero la plata queda retenida", "Se libera cuando te llega", "Si no llega, la plata no se mueve"]} />
    <Confeti en={s(3.6)} x={540} y={540} n={60} semilla="a1" />
    <Sfx nombre="candado" en={8} vol={0.8} />
    {[0, 1, 2].map((i) => <Sfx key={i} nombre="pop" en={s(1.5) + i * s(0.75)} vol={0.6} />)}
    <Sfx nombre="brillo" en={s(3.6)} vol={0.6} />
  </Escena>
);
export const NavidadInstagram: React.FC<{ musica?: boolean }> = ({ musica = true }) => (
  <AbsoluteFill style={{ background: "#0F1424" }}>
    {musica && <Musica />}
    <Cadena escenas={[[A1[0], <A1Gancho />], [A1[1], <Rebobina texto="⏪ 5 días antes…" />], [A1[2], <A1Tienda />], [A1[3], <A1Trado />], [A1[4], <Cierre frase={<>Compra tus regalos<br />tranquilo 🎄</>} />]]} />
  </AbsoluteFill>
);

// ================= Anuncio 2: el que regala algo usado (Marketplace) =================

const A2: [number, number, number, number, number] = [s(4.3), s(4.6), s(4.8), s(8), s(4)];
export const DURACION_SEGUNDAMANO = A2.reduce((a, b) => a + b, 0);

const A2Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const sube = f >= s(1.95) ? rebote(f, s(1.95)) : 0;
  return (
    <Interferencia en={s(1.8)} dur={14}>
      <Escena>
        <Pov />
        <Golpe en={0} y={350} cada={4} size={72} palabras={[{ t: "Compré" }, { t: "una" }, { t: "PLAY", color: DORADO }, { t: "usada", br: true }, { t: "para" }, { t: "regalar…", br: true }, { t: "y" }, { t: "llegó" }, { t: "esto:" }]} />
        <Regalo x={540} y={1000} size={420} cae={0} color="#7C3AED" abre={s(1.8)} vuelo={45} />
        {sube > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 880 - 260 * sube, textAlign: "center", fontSize: 230, transform: `rotate(${(1 - sube) * 30 - 8}deg)`, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }}>🧱</div>}
        <Remate en={s(2.4)} y={1190} texto="UN LADRILLO" size={150} />
        <Linea en={s(3.5)} y={1380} size={50} color="rgba(255,255,255,0.9)">Que no te pase esta Navidad 👇</Linea>
        <Sfx nombre="golpe" en={0} vol={0.7} /><Sfx nombre="caja" en={s(1.8)} vol={0.8} />
        <Sfx nombre="piedra" en={s(1.95)} vol={0.9} /><Sfx nombre="fracaso" en={s(2.4)} vol={0.7} /><Sfx nombre="golpe" en={s(2.4)} vol={0.9} />
        <Destello en={s(2.4)} fuerza={0.4} />
      </Escena>
    </Interferencia>
  );
};
const A2Precio: React.FC = () => {
  const f = useCurrentFrame();
  const tacha = interpolate(f, [s(1.4), s(1.75)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Escena nieve={false}>
      <Linea en={0} y={330} size={62}>Por Marketplace sale mucho más barata</Linea>
      <div style={{ position: "absolute", left: 140, right: 140, top: 560, textAlign: "center", opacity: suave(f, 6) }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: "rgba(255,255,255,0.75)" }}>En tienda</div>
        <div style={{ position: "relative", display: "inline-block", fontSize: 120, fontWeight: 800, color: "rgba(255,255,255,0.8)" }}>
          $600.000
          <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 16, borderRadius: 8, background: ROJO, transform: `scaleX(${tacha})`, transformOrigin: "left" }} />
        </div>
      </div>
      {f >= s(2.3) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center" }}>
          <div style={{ background: DORADO, color: C.tinta, borderRadius: 40, padding: "28px 50px", textAlign: "center", transform: `scale(${rebote(f, s(2.3))}) rotate(-3deg)`, boxShadow: "0 24px 60px rgba(0,0,0,0.4)" }}>
            <div style={{ fontSize: 44, fontWeight: 800 }}>Usada, como nueva</div>
            <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1 }}>$350.000</div>
          </div>
        </div>
      )}
      <Linea en={s(3.4)} y={1300} size={56} color={DORADO}>Regalazo a mitad de precio ✨</Linea>
      <Sfx nombre="tachon" en={s(1.4)} vol={0.7} /><Sfx nombre="pop_agudo" en={s(2.3)} vol={0.7} /><Sfx nombre="brillo" en={s(3.4)} vol={0.5} />
    </Escena>
  );
};
const A2Riesgo: React.FC = () => {
  const f = useCurrentFrame();
  const flashes = [{ e: "💸", t: "Te apura a transferir" }, { e: "🛠️", t: "Llega fallada" }, { e: "👻", t: "Te bloquea al pagar" }];
  return (
    <Interferencia en={s(1.1)} dur={10}>
      <Escena>
        <Linea en={0} y={300} size={66}>El problema: no conoces<br />al vendedor 😬</Linea>
        {flashes.map((fl, i) => {
          const t = s(1.1) + i * s(1.15);
          if (f < t) return null;
          const k = rebote(f, t);
          return (
            <div key={i} style={{ position: "absolute", left: 80, right: 80, top: 620 + i * 220, display: "flex", alignItems: "center", gap: 26, background: C.blanco, color: C.tinta, borderRadius: 34, padding: "26px 34px",
              transform: `translateX(${(1 - k) * (i % 2 ? -800 : 800)}px) rotate(${i % 2 ? 2 : -2}deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
              <span style={{ fontSize: 90 }}>{fl.e}</span>
              <span style={{ fontSize: 58, fontWeight: 800, whiteSpace: "nowrap" }}>{fl.t}</span>
            </div>
          );
        })}
        {[0, 1, 2].map((i) => <Sfx key={i} nombre="golpe" en={s(1.1) + i * s(1.15)} vol={0.55} />)}
      </Escena>
    </Interferencia>
  );
};
const A2Trado: React.FC = () => (
  <Escena>
    <Golpe en={0} y={270} cada={5} size={78} palabras={[{ t: "Con" }, { t: "Trado", color: DORADO }, { t: "la", br: true }, { t: "revisas" }, { t: "antes", br: true }, { t: "de" }, { t: "que" }, { t: "se" }, { t: "libere", br: true }, { t: "la" }, { t: "plata" }]} />
    <Sala y={770} titulo="PlayStation 5 · usada" monto="$350.000" en={8} estados={[[8, "creada"], [s(1.4), "retenido"], [s(5.6), "liberado"]]} />
    <Beneficios y={1160} en={s(2.3)} cada={s(1.05)} items={["En persona: la pruebas ahí mismo", "Por envío: la revisas al recibirla", "Recién ahí se libera la plata"]} />
    <Confeti en={s(5.6)} x={540} y={800} n={60} semilla="a2" />
    <Sfx nombre="whoosh_sube" en={8} vol={0.5} /><Sfx nombre="candado" en={s(1.4)} vol={0.8} />
    {[0, 1, 2].map((i) => <Sfx key={i} nombre="pop" en={s(2.3) + i * s(1.05)} vol={0.6} />)}
    <Sfx nombre="brillo" en={s(5.6)} vol={0.6} />
  </Escena>
);
export const NavidadSegundaMano: React.FC<{ musica?: boolean }> = ({ musica = true }) => (
  <AbsoluteFill style={{ background: "#0F1424" }}>
    {musica && <Musica />}
    <Cadena escenas={[[A2[0], <A2Gancho />], [A2[1], <A2Precio />], [A2[2], <A2Riesgo />], [A2[3], <A2Trado />], [A2[4], <Cierre frase={<>Regala usado,<br />sin miedo 🎁</>} />]]} />
  </AbsoluteFill>
);

// ================= Anuncio 3: el que vende por Instagram =================

const A3: [number, number, number, number, number] = [s(4), s(5.4), s(5), s(7.8), s(4)];
export const DURACION_VENDEDORES = A3.reduce((a, b) => a + b, 0);

const A3Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const k = rebote(f, 0);
  return (
    <Escena>
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", alignItems: "center", gap: 22, background: C.blanco, color: C.tinta, borderRadius: 34, padding: "26px 30px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.45)", transform: `translateY(${(1 - k) * -300}px) rotate(${(1 - k) * -6}deg)` }}>
        <div style={{ width: 82, height: 82, flex: "none", borderRadius: "50%", background: `conic-gradient(${DORADO}, ${ROJO}, #7C3AED, ${DORADO})`, padding: 4 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#EEF0F7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, color: "#5B6075" }}>M</div>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#6E7487" }}>Mensaje nuevo · ahora</div>
          <div style={{ fontSize: 46, fontWeight: 800 }}>¿Y cómo sé que no eres estafa? 🤔</div>
        </div>
      </div>
      <Golpe en={8} y={620} cada={5} size={92} palabras={[{ t: "Por" }, { t: "este" }, { t: "mensaje", br: true }, { t: "estás" }, { t: "PERDIENDO", color: DORADO, size: 140, br: true }, { t: "ventas" }, { t: "👇" }]} />
      {[0, 1, 2, 3].map((i) => {
        const t = s(2) + i * s(0.5);
        if (f < t) return null;
        const v = (f - t) / 30;
        return <div key={i} style={{ position: "absolute", left: [160, 640, 260, 700][i], top: 1250 - v * 260, fontSize: 52, fontWeight: 800, color: C.blanco, background: ROJO, borderRadius: 999, padding: "8px 24px",
          opacity: Math.max(0, 1 - v * 0.9), transform: `scale(${rebote(f, t)}) rotate(${i % 2 ? 6 : -6}deg)` }}>💸 −1 venta</div>;
      })}
      <Sfx nombre="msg_recibido" en={0} vol={0.9} /><Sfx nombre="golpe" en={8 + 4 * 5} vol={0.8} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} nombre="pop_grave" en={s(2) + i * s(0.5)} vol={0.5} />)}
    </Escena>
  );
};
const A3Mensajes: React.FC = () => {
  const f = useCurrentFrame();
  const dms = ["No conozco tu tienda…", "¿Puedo pagar cuando me llegue?", "¿Tienes alguna garantía? 😬", "Mmm, lo voy a pensar 😅"];
  return (
    <Escena nieve={false}>
      <Linea en={0} y={280} size={62}>Y no es el único 😩</Linea>
      {dms.map((d, i) => {
        const t = 10 + i * s(0.95);
        if (f < t) return null;
        const k = rebote(f, t);
        return (
          <div key={i} style={{ position: "absolute", left: 90, right: 90, top: 440 + i * 175, display: "flex", alignItems: "center", gap: 22, background: C.blanco, color: C.tinta, borderRadius: 32, padding: "22px 28px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.35)", transform: `translateY(${(1 - k) * -200}px) scale(${k})` }}>
            <div style={{ width: 70, height: 70, flex: "none", borderRadius: "50%", background: `conic-gradient(${DORADO}, ${ROJO}, #7C3AED, ${DORADO})`, padding: 4 }}>
              <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#EEF0F7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "#5B6075" }}>{"MJCA"[i]}</div>
            </div>
            <span style={{ fontSize: 42, fontWeight: 700 }}>{d}</span>
          </div>
        );
      })}
      <Linea en={s(4.2)} y={1200} size={60} color={DORADO}>…y no te compran 💸</Linea>
      {[0, 1, 2, 3].map((i) => <Sfx key={i} nombre="msg_recibido" en={10 + i * s(0.95)} vol={0.7} />)}
      <Sfx nombre="fracaso" en={s(4.2)} vol={0.5} />
    </Escena>
  );
};
const A3Link: React.FC = () => {
  const f = useCurrentFrame();
  const Bur: React.FC<{ en: number; mio?: boolean; children: React.ReactNode }> = ({ en, mio, children }) => {
    if (f < en) return null;
    const k = rebote(f, en);
    return <div style={{ alignSelf: mio ? "flex-end" : "flex-start", maxWidth: "84%", fontSize: 46, fontWeight: 700, lineHeight: 1.2, padding: "20px 28px", borderRadius: mio ? "30px 30px 10px 30px" : "30px 30px 30px 10px",
      background: mio ? "#DCF8C6" : C.blanco, color: C.tinta, boxShadow: "0 12px 30px rgba(0,0,0,0.3)", transform: `scale(${k})`, transformOrigin: mio ? "right bottom" : "left bottom" }}>{children}</div>;
  };
  return (
    <Escena>
      <Linea en={0} y={280} size={64}>Mándales tu link de Trado 👇</Linea>
      <div style={{ position: "absolute", left: 70, right: 70, top: 430, display: "flex", flexDirection: "column", gap: 22 }}>
        <Bur en={10}>¿Y cómo sé que no eres estafa? 🤔</Bur>
        <Bur en={s(1.4)} mio>Paga en esta sala: la plata queda retenida hasta que te llegue 🎁</Bur>
      </div>
      <Sala y={900} x={220} ancho={640} titulo="Caja de regalo · envío" monto="$34.990" en={s(2.5)} estados={[[s(2.5), "creada"], [s(3.7), "retenido"]]} />
      <Linea en={s(3.7)} y={1350} size={58} fondo={C.blanco} colorTexto={C.tinta}>"¡Así sí! Pago altiro 🙌"</Linea>
      <Sfx nombre="msg_recibido" en={10} /><Sfx nombre="msg_enviado" en={s(1.4)} /><Sfx nombre="pop_agudo" en={s(2.5)} vol={0.6} /><Sfx nombre="candado" en={s(3.7)} vol={0.8} />
    </Escena>
  );
};
const A3Beneficios: React.FC = () => (
  <Escena>
    <Golpe en={0} y={290} cada={5} size={92} palabras={[{ t: "Vende" }, { t: "más", color: DORADO }, { t: "esta", br: true }, { t: "Navidad", color: DORADO }, { t: "🎄" }]} />
    <Beneficios y={560} en={s(1)} cada={s(1.1)} items={["Le vendes a gente que no te conoce", "El cliente paga antes: ves «Pago retenido»", "Despachas tranquilo y la plata te llega", "Tu primera sala, sin comisión"]} />
    <Confeti en={s(5.8)} x={540} y={600} n={70} semilla="a3" />
    {[0, 1, 2, 3].map((i) => <Sfx key={i} nombre="pop" en={s(1) + i * s(1.1)} vol={0.6} />)}
    <Sfx nombre="brillo" en={s(5.8)} vol={0.6} />
  </Escena>
);
export const NavidadVendedores: React.FC<{ musica?: boolean }> = ({ musica = true }) => (
  <AbsoluteFill style={{ background: "#0F1424" }}>
    {musica && <Musica />}
    <Cadena escenas={[[A3[0], <A3Gancho />], [A3[1], <A3Mensajes />], [A3[2], <A3Link />], [A3[3], <A3Beneficios />], [A3[4], <Cierre frase={<>Que esta Navidad<br />te compren más 🎁</>} />]]} />
  </AbsoluteFill>
);

// ================= Anuncio 4: entradas de reventa para conciertos =================
// Sin artistas, festivales ni ticketeras reales. Lo que se dice de Trado: la plata queda retenida,
// revisas la entrada y, si no es válida, lo reportas y la plata no se mueve.

const A4: [number, number, number, number, number, number] = [s(4.4), s(0.9), s(5.2), s(4), s(8), s(4)];
export const DURACION_ENTRADAS = A4.reduce((a, b) => a + b, 0);

/** Un QR inventado, dibujado con cuadritos (no lleva a ningún lado) */
const QrFalso: React.FC<{ size: number; semilla?: string }> = ({ size, semilla = "qr" }) => {
  const n = 21, c = size / n;
  const ojo = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block", background: C.blanco }}>
      {Array.from({ length: n * n }, (_, i) => {
        const x = i % n, y = Math.floor(i / n);
        if (ojo(x, y)) return null;
        return random(`${semilla}${i}`) > 0.52 ? <rect key={i} x={x * c} y={y * c} width={c} height={c} fill={C.tinta} /> : null;
      })}
      {[[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y], k) => (
        <g key={k}><rect x={x * c} y={y * c} width={7 * c} height={7 * c} fill={C.tinta} /><rect x={(x + 1) * c} y={(y + 1) * c} width={5 * c} height={5 * c} fill={C.blanco} /><rect x={(x + 2) * c} y={(y + 2) * c} width={3 * c} height={3 * c} fill={C.tinta} /></g>
      ))}
    </svg>
  );
};

/** Entrada de concierto genérica */
const Entrada: React.FC<{ x: number; y: number; ancho?: number; giro?: number; nombre?: string; semilla?: string }> = ({ x, y, ancho = 760, giro = 0, nombre, semilla }) => {
  const alto = ancho * 0.46;
  return (
    <div style={{ position: "absolute", left: x - ancho / 2, top: y - alto / 2, width: ancho, height: alto, transform: `rotate(${giro}deg)`, display: "flex", borderRadius: 28, overflow: "hidden",
      boxShadow: "0 30px 70px rgba(0,0,0,0.5)", background: `linear-gradient(120deg, #7C3AED, ${ROJO} 70%, ${DORADO})`, color: C.blanco, fontFamily: FUENTE }}>
      <div style={{ flex: 1, padding: ancho * 0.05, display: "flex", flexDirection: "column", justifyContent: "space-between", borderRight: "4px dashed rgba(255,255,255,0.6)" }}>
        <div style={{ fontSize: ancho * 0.03, fontWeight: 800, letterSpacing: "0.16em", opacity: 0.9 }}>CONCIERTO · VERANO 2027</div>
        <div style={{ fontSize: ancho * 0.085, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em" }}>🎤 Cancha<br />general</div>
        <div style={{ fontSize: nombre ? ancho * 0.062 : ancho * 0.032, fontWeight: 800, opacity: nombre ? 1 : 0.9, background: nombre ? "rgba(15,20,36,0.55)" : undefined, borderRadius: 12, padding: nombre ? "2px 10px" : 0, alignSelf: "flex-start" }}>{nombre ? `Para: ${nombre}` : "Sábado · 21:00 · Acceso 1"}</div>
      </div>
      <div style={{ width: alto * 0.9, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.12)" }}>
        <div style={{ padding: 8, background: C.blanco, borderRadius: 10 }}><QrFalso size={alto * 0.62} semilla={semilla} /></div>
      </div>
    </div>
  );
};

const A4Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const barrido = interpolate(f, [s(1.6), s(2.4)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const error = f >= s(2.5);
  const k = rebote(f, 4);
  return (
    <Interferencia en={s(2.5)} dur={16}>
      <Escena>
        <Pov />
        <Golpe en={0} y={350} cada={4} size={72} palabras={[{ t: "Le" }, { t: "regalaste" }, { t: "entradas", color: DORADO, br: true }, { t: "para" }, { t: "el" }, { t: "concierto…" }]} />
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - k) * 900}px) rotate(${(1 - k) * 10}deg)` }}>
          <Entrada x={540} y={860} giro={-3} semilla="regalo" />
        </div>
        {f >= s(1.6) && !error && <div style={{ position: "absolute", left: 160, right: 160, top: 690 + barrido * 330, height: 10, background: "#7CFFB2", boxShadow: "0 0 30px #7CFFB2", borderRadius: 5 }} />}
        {error && <AbsoluteFill style={{ background: `rgba(229,72,77,${0.35 * Math.max(0, 1 - (f - s(2.5)) / 20)})` }} />}
        <Remate en={s(2.5)} y={1130} texto="❌ QR YA USADO" size={104} color={C.blanco} />
        <Linea en={s(3.3)} y={1300} size={50} color="rgba(255,255,255,0.9)">Y se quedaron afuera 😭</Linea>
        <Sfx nombre="golpe" en={0} vol={0.6} /><Sfx nombre="whoosh_sube" en={4} vol={0.5} />
        <Sfx nombre="beep" en={s(1.6)} vol={0.5} /><Sfx nombre="fracaso" en={s(2.5)} vol={0.8} /><Sfx nombre="golpe" en={s(2.5)} vol={0.9} />
        <Destello en={s(2.5)} fuerza={0.35} />
      </Escena>
    </Interferencia>
  );
};

const A4Reventa: React.FC = () => {
  const f = useCurrentFrame();
  const Bur: React.FC<{ en: number; mio?: boolean; children: React.ReactNode }> = ({ en, mio, children }) => {
    if (f < en) return null;
    const k = rebote(f, en);
    return <div style={{ alignSelf: mio ? "flex-end" : "flex-start", maxWidth: "84%", fontSize: 46, fontWeight: 700, lineHeight: 1.2, padding: "20px 28px", borderRadius: mio ? "30px 30px 10px 30px" : "30px 30px 30px 10px",
      background: mio ? "#DCF8C6" : C.blanco, color: C.tinta, boxShadow: "0 12px 30px rgba(0,0,0,0.3)", transform: `scale(${k})`, transformOrigin: mio ? "right bottom" : "left bottom" }}>{children}</div>;
  };
  return (
    <Escena nieve={false}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 270, display: "flex", alignItems: "center", gap: 20, background: C.blanco, color: C.tinta, borderRadius: 32, padding: "22px 28px",
        boxShadow: "0 16px 40px rgba(0,0,0,0.35)", transform: `scale(${rebote(f, 0)})` }}>
        <div style={{ width: 80, height: 80, flex: "none", borderRadius: "50%", background: `conic-gradient(${DORADO}, ${ROJO}, #7C3AED, ${DORADO})`, padding: 4 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#EEF0F7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>🎟️</div>
        </div>
        <div>
          <div style={{ fontSize: 30, fontWeight: 800 }}>entradas.reventa.cl</div>
          <div style={{ fontSize: 40, fontWeight: 800 }}>Agotado en la ticketera 🔥 Vendo 2</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 470, display: "flex", flexDirection: "column", gap: 22 }}>
        <Bur en={s(0.9)} mio>¿Me las transfieres a mi nombre por la ticketera?</Bur>
        <Bur en={s(2)}>No se puede 😅 Transfiéreme y te mando el PDF altiro 🙏</Bur>
        <Bur en={s(3.2)} mio>Ya, dale. Transferido 🙌</Bur>
      </div>
      <Linea en={s(4.2)} y={1250} size={50} color={DORADO}>Te mandó el PDF… y ahí quedó.</Linea>
      <Sfx nombre="pop" en={0} vol={0.5} /><Sfx nombre="msg_enviado" en={s(0.9)} /><Sfx nombre="msg_recibido" en={s(2)} /><Sfx nombre="msg_enviado" en={s(3.2)} />
    </Escena>
  );
};

const A4Copias: React.FC = () => {
  const f = useCurrentFrame();
  const nombres = ["Javi", "Cata", "Nico", "Tú 😳"];
  return (
    <Escena>
      <Linea en={0} y={280} size={64}>El mismo PDF se lo vendió a…</Linea>
      {nombres.map((n, i) => {
        const t = s(0.7) + i * s(0.7);
        if (f < t) return null;
        const k = rebote(f, t);
        return (
          <div key={i} style={{ position: "absolute", inset: 0, transform: `translate(${(1 - k) * 600}px, ${(1 - k) * -300}px) scale(${0.62 + 0.38 * k})`, transformOrigin: "50% 40%" }}>
            <Entrada x={[290, 790, 290, 790][i]} y={[600, 640, 930, 970][i]} ancho={470} giro={[-6, 5, -3, 4][i]} nombre={n} semilla="regalo" />
          </div>
        );
      })}
      <Remate en={s(3.4)} y={1210} texto="4 PERSONAS" size={130} />
      {nombres.map((_, i) => <Sfx key={i} nombre="pop_agudo" en={s(0.7) + i * s(0.7)} vol={0.6} />)}
      <Sfx nombre="golpe" en={s(3.4)} vol={0.8} />
    </Escena>
  );
};

const A4Trado: React.FC = () => (
  <Escena>
    <Golpe en={0} y={270} cada={5} size={80} palabras={[{ t: "Con" }, { t: "Trado,", color: DORADO }, { t: "la", br: true }, { t: "plata" }, { t: "no" }, { t: "se" }, { t: "va", br: true }, { t: "con" }, { t: "el" }, { t: "revendedor" }]} />
    <Sala y={600} titulo="2 entradas · cancha general" monto="$240.000" en={8} estados={[[8, "creada"], [s(1.4), "retenido"], [s(6.2), "liberado"]]} />
    <Beneficios y={1000} en={s(2.2)} cada={s(1.1)} items={["Pagas, pero la plata queda retenida", "Pide que te la transfiera a tu nombre", "Si no es válida, la plata no se mueve"]} />
    <Confeti en={s(6.2)} x={540} y={700} n={60} semilla="a4" />
    <Sfx nombre="whoosh_sube" en={8} vol={0.5} /><Sfx nombre="candado" en={s(1.4)} vol={0.8} />
    {[0, 1, 2].map((i) => <Sfx key={i} nombre="pop" en={s(2.2) + i * s(1.1)} vol={0.6} />)}
    <Sfx nombre="brillo" en={s(6.2)} vol={0.6} />
  </Escena>
);

export const NavidadEntradas: React.FC<{ musica?: boolean }> = ({ musica = true }) => (
  <AbsoluteFill style={{ background: "#0F1424" }}>
    {musica && <Musica />}
    <Cadena escenas={[[A4[0], <A4Gancho />], [A4[1], <Rebobina texto="⏪ 2 semanas antes…" />], [A4[2], <A4Reventa />], [A4[3], <A4Copias />], [A4[4], <A4Trado />], [A4[5], <Cierre frase={<>Regala entradas<br />sin quedarte afuera 🎤</>} />]]} />
  </AbsoluteFill>
);

// ================= Anuncio 5: "La seguridad es parte del trato" (campaña general) =================
// Un solo plano del mismo celular: 5 s de tensión comprando un iPhone para regalo (el vendedor apura,
// corre la cuenta regresiva, el pulgar va a "Transferir"), se corta justo antes de tocar, la pantalla
// se apaga y aparece Trado con el eslogan. Después la misma pantalla muestra la sala protegida.

const T5 = { corte: s(5), negro: s(5.4), logo: s(5.6), sala: s(10.2), fin: s(14.6) };
export const DURACION_TRATO = T5.fin + s(4);

const MSJ5: { de: "otro" | "yo"; t: string; en: number; sacude?: boolean }[] = [
  { de: "otro", t: "iPhone 14 como nuevo 🎁 $420.000. Ideal pa regalo", en: -12 },
  { de: "yo", t: "¿Lo puedo ver antes de pagar?", en: 14 },
  { de: "otro", t: "Transfiéreme YA o se lo vendo a otro 😤", en: 42, sacude: true },
  { de: "otro", t: "Tengo 3 interesados 🔥", en: 70 },
  { de: "otro", t: "¿¿Y?? ⏳", en: 100, sacude: true },
];

const Celular5: React.FC = () => {
  const f = useCurrentFrame();
  const tension = f < T5.corte;
  // Cámara: se acerca al botón durante la tensión, se aleja cuando aparece Trado, sube para la sala
  const zoom = f < T5.negro
    ? interpolate(f, [0, T5.corte], [1, 1.22], { extrapolateRight: "clamp", easing: (t) => t * t })
    : interpolate(f, [T5.logo, T5.logo + 22], [1.22, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 });
  const subir = 0;
  // Pulso / temblor de la tensión
  const ultimo = MSJ5.filter((m) => m.sacude && f >= m.en).pop();
  const sac = ultimo && f < ultimo.en + 8 ? (1 - (f - ultimo.en) / 8) * 16 : 0;
  const nervio = tension ? interpolate(f, [60, T5.corte], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const dx = sac * Math.sin(f * 3.3) + nervio * Math.sin(f * 1.7), dy = sac * Math.cos(f * 2.6) + nervio * Math.cos(f * 2.1);
  const glitch = f >= T5.corte && f < T5.negro;
  const seg = Math.max(0, 10 - Math.floor(f / 15));
  const boton = f >= 56 ? rebote(f, 56) : 0;
  const late = 1 + 0.05 * Math.sin(f / 2.2);
  const dedo = interpolate(f, [86, T5.corte - 4], [1900, 1300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 2 });
  const dedoFuera = interpolate(f, [T5.negro, T5.negro + 10], [0, 700], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy - subir}px) scale(${zoom})`, transformOrigin: "540px 1290px" }}>
      <div style={{ position: "absolute", left: 200, top: 330, width: 680, height: 1140, borderRadius: 84, background: "#0B0E1A", padding: 18,
        boxShadow: tension ? "0 40px 100px rgba(0,0,0,0.7), 0 0 0 3px rgba(255,255,255,0.06)" : "0 40px 100px rgba(0,0,0,0.55), 0 0 90px rgba(167,139,250,0.45)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 66, overflow: "hidden", position: "relative", background: tension || glitch ? "#F3F4F8" : MARCA, color: C.tinta }}>
          {(tension || glitch) && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "22px 46px 0", fontSize: 26, fontWeight: 800 }}><span>23:41</span><span>23 dic 🎄</span></div>
              <div style={{ margin: "12px 0 0", padding: "14px 28px 18px", display: "flex", alignItems: "center", gap: 18, background: C.blanco, borderBottom: "2px solid #E8EAF2" }}>
                <div style={{ width: 78, height: 78, borderRadius: "50%", background: "#DDE1EC", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 42 }}>👤</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 32, fontWeight: 800 }}>Vendedor iPhone</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: "#8A8FA3" }}>escribiendo…</div>
                </div>
                <div style={{ fontSize: 34, fontWeight: 800, color: C.blanco, background: seg <= 3 ? ROJO : C.naranjo, borderRadius: 999, padding: "8px 18px",
                  transform: `scale(${1 + 0.12 * Math.max(0, 1 - (f % 15) / 6)})` }}>⏳ 0:{String(seg).padStart(2, "0")}</div>
              </div>
              <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
                {MSJ5.filter((m) => f >= m.en).map((m, i) => {
                  const k = rebote(f, m.en);
                  const yo = m.de === "yo";
                  return (
                    <div key={i} style={{ alignSelf: yo ? "flex-end" : "flex-start", maxWidth: "82%", fontSize: 36, fontWeight: 700, lineHeight: 1.22, padding: "18px 24px",
                      borderRadius: 30, borderBottomLeftRadius: yo ? 30 : 8, borderBottomRightRadius: yo ? 8 : 30,
                      background: yo ? C.azul : C.blanco, color: yo ? C.blanco : C.tinta, boxShadow: "0 4px 14px rgba(15,20,36,0.08)",
                      transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: yo ? "right bottom" : "left bottom", opacity: Math.min(1, k * 2) }}>{m.t}</div>
                  );
                })}
              </div>
              {boton > 0 && (
                <div style={{ position: "absolute", left: 30, right: 30, bottom: 44, height: 124, borderRadius: 34, background: `linear-gradient(135deg, ${C.naranjo}, ${ROJO})`, color: C.blanco,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 46, fontWeight: 800, boxShadow: `0 0 0 ${8 + 8 * Math.sin(f / 2.2)}px rgba(229,72,77,0.25)`,
                  transform: `scale(${boton * late})` }}>Transferir $420.000</div>
              )}
            </>
          )}
          {/* pantalla apagada entre el corte y Trado */}
          <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(f, [T5.corte + 4, T5.negro, T5.logo, T5.logo + 8], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
          {f >= T5.logo && f < T5.sala + 6 && (
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 46, color: C.blanco,
              opacity: interpolate(f, [T5.sala, T5.sala + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              <img src={staticFile("logos/trado blanco.svg")} style={{ width: 420, transform: `scale(${rebote(f, T5.logo)})` }} />
              <div style={{ textAlign: "center", fontSize: 76, fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.035em", padding: "0 40px" }}>
                {[["La", 0], ["seguridad", 1], ["es", 2], ["parte", 3], ["del", 4], ["trato.", 5]].map(([p, i]) => {
                  const t = T5.logo + 16 + (i as number) * 6;
                  if (f < t) return null;
                  const k = rebote(f, t);
                  const dorado = p === "trato." || p === "seguridad";
                  return <span key={p as string} style={{ display: "inline-block", margin: "0 0.12em", color: dorado ? DORADO : C.blanco, transform: `scale(${1 + 0.9 * (1 - k)})`, opacity: Math.min(1, k * 2) }}>{p}</span>;
                })}
              </div>
            </div>
          )}
          {f >= T5.sala && (
            <div style={{ position: "absolute", inset: 0, background: FONDO }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", fontSize: 34, fontWeight: 800, color: "rgba(255,255,255,0.8)", letterSpacing: "0.1em" }}>MISMA COMPRA, CON TRADO</div>
              <Sala y={220} x={30} ancho={584} titulo="iPhone 14 · regalo 🎁" monto="$420.000" en={T5.sala + 4} estados={[[T5.sala + 4, "creada"], [T5.sala + 30, "retenido"], [T5.sala + 96, "liberado"]]} />
              <div style={{ position: "absolute", left: 30, right: 30, top: 680, fontSize: 46, fontWeight: 800, lineHeight: 1.25, color: C.blanco, textAlign: "center" }}>
                {f >= T5.sala + 56 && f < T5.sala + 96 && <div style={{ opacity: suave(f, T5.sala + 56) }}>📱 Lo recibes y lo revisas</div>}
                {f >= T5.sala + 96 && <div style={{ opacity: suave(f, T5.sala + 96) }}>✓ Recién ahí le llega la plata al vendedor</div>}
              </div>
            </div>
          )}
          {glitch && <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(0deg, rgba(229,72,77,0.35) 0 8px, transparent 8px 18px)`, transform: `translateX(${Math.sin(f * 5) * 20}px)` }} />}
        </div>
      </div>
      {/* pulgar que va al botón */}
      {f >= 86 && dedoFuera < 700 && <div style={{ position: "absolute", left: 470, top: dedo + dedoFuera, fontSize: 210, transform: `rotate(-8deg)`, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }}>👆</div>}
    </AbsoluteFill>
  );
};

const Trato: React.FC = () => {
  const f = useCurrentFrame();
  const tension = f < T5.negro;
  const latido = Math.max(0, Math.sin((f / (f < 90 ? 15 : 10)) * Math.PI)) ** 6; // late más rápido al final
  return (
    <AbsoluteFill style={{ background: tension ? "#0B0E1A" : FONDO, fontFamily: FUENTE, color: C.blanco, overflow: "hidden" }}>
      {!tension && <><Bokeh /><Nieve /><Rayos en={T5.logo} x={540} y={900} r={620} /></>}
      {tension && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, transparent 35%, rgba(229,72,77,${0.18 + 0.32 * latido}) 100%)` }} />}
      <Celular5 />
      {f < 124 && <div style={{ opacity: interpolate(f, [112, 124], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}><Golpe en={-14} y={150} cada={4} size={92} palabras={[{ t: "¿Le" }, { t: "transfieres?", color: DORADO }, { t: "😬" }]} /></div>}
      {f >= T5.logo + 54 && f < T5.sala && <Linea en={T5.logo + 54} y={1640} size={46}>Esta Navidad, compra tranquilo 🎄</Linea>}
      {f >= T5.sala && <Linea en={T5.sala + 4} hasta={T5.sala + 96} y={190} size={58} fondo={DORADO} colorTexto={C.tinta}>Pagas, y la plata queda retenida 🔒</Linea>}
      <Linea en={T5.sala + 96} y={190} size={58} fondo={DORADO} colorTexto={C.tinta}>Todo bien → se libera ✓</Linea>
      <Destello en={T5.corte} fuerza={0.7} />
      <Destello en={T5.logo} fuerza={0.4} />
      {/* sonido: tensión + reloj + latidos, corte en seco, campanas con Trado */}
      <Sequence durationInFrames={T5.corte}><Audio src={staticFile("sfx/musica_tension.wav")} volume={0.55} /></Sequence>
      {Array.from({ length: 10 }, (_, i) => <Sfx key={`t${i}`} nombre="tic" en={i * 15} vol={0.5} />)}
      {MSJ5.map((m, i) => <Sfx key={`m${i}`} nombre={m.de === "yo" ? "msg_enviado" : "msg_recibido"} en={m.en} vol={0.7} />)}
      <Sfx nombre="golpe" en={42} vol={0.6} /><Sfx nombre="golpe" en={100} vol={0.7} /><Sfx nombre="pop" en={56} vol={0.5} />
      <Sfx nombre="whoosh_sube" en={86} vol={0.5} />
      <Sfx nombre="tachon" en={T5.corte} vol={0.9} /><Sfx nombre="golpe" en={T5.corte} vol={1} />
      <Sfx nombre="campanas" en={T5.logo} vol={0.8} /><Sfx nombre="brillo" en={T5.logo + 16} vol={0.6} />
      <Sfx nombre="candado" en={T5.sala + 30} vol={0.8} /><Sfx nombre="pop_agudo" en={T5.sala + 96} vol={0.7} />
    </AbsoluteFill>
  );
};

export const NavidadTrato: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0E1A" }}>
    <Sequence from={T5.logo}><Audio src={staticFile("sfx/musica_navidad.wav")} volume={0.8} /></Sequence>
    <Cadena escenas={[[T5.fin, <Trato />], [s(4), <Cierre frase={<>La seguridad es<br />parte del trato 🎄</>} />]]} />
  </AbsoluteFill>
);

// ================= Anuncio 5b: misma tensión, y la segunda parte sigue en el mismo chat =================
// Corte → Trado con el eslogan en la pantalla → se rebobina el chat → el botón "Transferir" se da vuelta a
// "Pagar con Trado" → el vendedor no quiere, te bloquea → "SE FUE". La plata nunca salió.

const T6 = { corte: s(5), negro: s(5.4), logo: s(5.6), rebobina: s(8.6), chat: s(9.6), tap: s(11), bloqueo: s(17), fin: s(20) };
// La tensión de este parte desde cero (el primer mensaje entra en pantalla) y va un poco más pausada
const MSJ6A: typeof MSJ5 = [
  { de: "otro", t: "iPhone 14 como nuevo 🎁 $420.000. Ideal pa regalo", en: 4 },
  { de: "yo", t: "¿Lo puedo ver antes de pagar?", en: 28 },
  { de: "otro", t: "Transfiéreme YA o se lo vendo a otro 😤", en: 52, sacude: true },
  { de: "otro", t: "Tengo 3 interesados 🔥", en: 78 },
  { de: "otro", t: "¿¿Y?? ⏳", en: 106, sacude: true },
];
export const DURACION_TRATO2 = T6.fin + s(4);

type Msj6 = { de: "otro" | "yo" | "sistema"; t: string; en: number; sacude?: boolean; tarjeta?: boolean };
const MSJ6: Msj6[] = [
  ...MSJ6A.map((m) => ({ ...m, en: m.en - 1000 })), // ya estaban
  { de: "yo", t: "", en: T6.tap + 2, tarjeta: true },
  { de: "otro", t: "¿Trado? ¿Qué es eso? 🤨", en: s(12.3) },
  { de: "yo", t: "Pago ahí y la plata queda retenida hasta que me llegue", en: s(13.6) },
  { de: "otro", t: "Nah… solo transferencia", en: s(15.6) },
  { de: "sistema", t: "🚫 Vendedor iPhone te bloqueó", en: T6.bloqueo },
];

/** La pantalla del chat dibujada para un cuadro `v` (puede ser un cuadro "virtual" al rebobinar) */
const Pantalla6: React.FC<{ v: number; mensajes: Msj6[]; seg?: number | null; boton?: "transferir" | "trado" | null; giro?: number; bloqueado?: boolean }> = ({ v, mensajes, seg, boton, giro = 0, bloqueado }) => {
  const visibles = mensajes.filter((m) => v >= m.en).slice(-5);
  const late = 1 + 0.05 * Math.sin(v / 2.2);
  const esTrado = boton === "trado";
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "22px 46px 0", fontSize: 26, fontWeight: 800 }}><span>23:41</span><span>23 dic 🎄</span></div>
      <div style={{ margin: "12px 0 0", padding: "14px 28px 18px", display: "flex", alignItems: "center", gap: 18, background: C.blanco, borderBottom: "2px solid #E8EAF2" }}>
        <div style={{ width: 78, height: 78, borderRadius: "50%", background: bloqueado ? "#F4D3D4" : "#DDE1EC", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 42 }}>{bloqueado ? "🚫" : "👤"}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: bloqueado ? "#9AA0B4" : C.tinta }}>Vendedor iPhone</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: bloqueado ? ROJO : "#8A8FA3" }}>{bloqueado ? "te bloqueó" : "escribiendo…"}</div>
        </div>
        {seg != null && (
          <div style={{ fontSize: 34, fontWeight: 800, color: C.blanco, background: seg <= 3 ? ROJO : C.naranjo, borderRadius: 999, padding: "8px 18px",
            transform: `scale(${1 + 0.12 * Math.max(0, 1 - (((v % 15) + 15) % 15) / 6)})` }}>⏳ 0:{String(seg).padStart(2, "0")}</div>
        )}
      </div>
      <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        {visibles.map((m) => {
          const k = rebote(v, m.en);
          if (m.de === "sistema") {
            return <div key={m.en} style={{ alignSelf: "center", fontSize: 32, fontWeight: 800, color: ROJO, background: "#FDE8E8", borderRadius: 999, padding: "12px 26px", transform: `scale(${k})` }}>{m.t}</div>;
          }
          const yo = m.de === "yo";
          const base: React.CSSProperties = { alignSelf: yo ? "flex-end" : "flex-start", maxWidth: "82%", borderRadius: 30, borderBottomLeftRadius: yo ? 30 : 8, borderBottomRightRadius: yo ? 8 : 30,
            boxShadow: "0 4px 14px rgba(15,20,36,0.08)", transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: yo ? "right bottom" : "left bottom", opacity: Math.min(1, k * 2) };
          if (m.tarjeta) {
            return (
              <div key={m.en} style={{ ...base, background: C.azul, padding: 12, width: 470 }}>
                <div style={{ background: C.blanco, borderRadius: 22, overflow: "hidden" }}>
                  <div style={{ background: MARCA, padding: "14px 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <img src={staticFile("logos/trado blanco.svg")} style={{ height: 34 }} />
                    <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "0.1em", color: "rgba(255,255,255,0.85)" }}>SALA PROTEGIDA</span>
                  </div>
                  <div style={{ padding: "14px 22px 18px", color: C.tinta }}>
                    <div style={{ fontSize: 26, fontWeight: 700, color: "#5B6075" }}>iPhone 14 · regalo 🎁</div>
                    <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: "-0.03em" }}>$420.000</div>
                    <div style={{ marginTop: 6, fontSize: 26, fontWeight: 800, color: C.azul }}>🔒 Te pago por aquí</div>
                  </div>
                </div>
              </div>
            );
          }
          return <div key={m.en} style={{ ...base, fontSize: 36, fontWeight: 700, lineHeight: 1.22, padding: "18px 24px", background: yo ? C.azul : C.blanco, color: yo ? C.blanco : C.tinta }}>{m.t}</div>;
        })}
      </div>
      {boton && (
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 44, height: 124, perspective: 900 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 34, background: esTrado ? MARCA : `linear-gradient(135deg, ${C.naranjo}, ${ROJO})`, color: C.blanco,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 46, fontWeight: 800,
            boxShadow: esTrado ? `0 0 0 ${8 + 8 * Math.sin(v / 3)}px rgba(124,58,237,0.3)` : `0 0 0 ${8 + 8 * Math.sin(v / 2.2)}px rgba(229,72,77,0.25)`,
            transform: `rotateX(${giro}deg) scale(${esTrado ? 1 + 0.03 * Math.sin(v / 4) : late})` }}>
            {esTrado ? <>Pagar con <img src={staticFile("logos/trado blanco.svg")} style={{ height: 46 }} /> 🔒</> : "Transferir $420.000"}
          </div>
        </div>
      )}
    </>
  );
};

const Celular6: React.FC = () => {
  const f = useCurrentFrame();
  const tension = f < T6.corte;
  const glitch = f >= T6.corte && f < T6.negro;
  const rebobinando = f >= T6.rebobina && f < T6.chat;
  const enChat2 = f >= T6.chat;
  const zoom = f < T6.negro
    ? interpolate(f, [0, T6.corte], [1, 1.22], { extrapolateRight: "clamp", easing: (t) => t * t })
    : f < T6.rebobina
      ? interpolate(f, [T6.logo, T6.logo + 22], [1.22, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 })
      : interpolate(f, [T6.rebobina, T6.rebobina + 14], [0.92, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 });
  // temblores: mensajes que apuran, nervio creciente, y el bloqueo
  const golpes = [...MSJ6A.filter((m) => m.sacude).map((m) => m.en), T6.bloqueo];
  const ult = golpes.filter((g) => f >= g).pop();
  const sac = ult !== undefined && f < ult + 8 ? (1 - (f - ult) / 8) * 16 : 0;
  const nervio = tension ? interpolate(f, [60, T6.corte], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const dx = sac * Math.sin(f * 3.3) + nervio * Math.sin(f * 1.7), dy = sac * Math.cos(f * 2.6) + nervio * Math.cos(f * 2.1);
  // cuadro "virtual" del chat: en vivo durante la tensión, hacia atrás al rebobinar, congelado justo antes del dedo
  const PAUSA = 118;
  const v = tension || glitch ? f : rebobinando ? interpolate(f, [T6.rebobina, T6.chat], [T5.corte, PAUSA], { extrapolateRight: "clamp" }) : PAUSA;
  const giro = interpolate(f, [T6.chat + 4, T6.chat + 16], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const boton: "transferir" | "trado" | null = !enChat2 ? (v >= 62 ? "transferir" : null) : f >= T6.tap + 2 ? null : giro >= 90 ? "trado" : "transferir";
  const seg = enChat2 ? (f >= T6.tap ? null : 3) : Math.max(0, 10 - Math.floor(v / 15));
  // el dedo: va a "Transferir", se va con el corte, vuelve a tocar "Pagar con Trado"
  const dedo1 = interpolate(f, [86, T6.corte - 4], [1900, 1300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 2 });
  const fuera1 = interpolate(f, [T6.negro, T6.negro + 10], [0, 700], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dedo2 = interpolate(f, [T6.tap - 18, T6.tap, T6.tap + 3, T6.tap + 16], [1900, 1300, 1320, 1950], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const muestraDedo1 = f >= 86 && fuera1 < 700 && f < T6.logo;
  const muestraDedo2 = f >= T6.tap - 18 && f < T6.tap + 16;
  const pantallaChat = tension || glitch || f >= T6.rebobina;
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, transformOrigin: "540px 1290px" }}>
      <div style={{ position: "absolute", left: 200, top: 330, width: 680, height: 1140, borderRadius: 84, background: "#0B0E1A", padding: 18,
        boxShadow: tension ? "0 40px 100px rgba(0,0,0,0.7)" : "0 40px 100px rgba(0,0,0,0.55), 0 0 90px rgba(167,139,250,0.45)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 66, overflow: "hidden", position: "relative", background: pantallaChat ? "#F3F4F8" : MARCA, color: C.tinta }}>
          {pantallaChat && <Pantalla6 v={v} mensajes={enChat2 ? MSJ6.map((m) => (m.en < 0 ? m : { ...m, en: m.en - f + PAUSA })) : MSJ6A} seg={seg} boton={boton} giro={giro >= 90 ? giro - 180 : giro} bloqueado={f >= T6.bloqueo} />}
          {/* apagón entre el corte y Trado */}
          <div style={{ position: "absolute", inset: 0, background: "#000", opacity: interpolate(f, [T6.corte + 4, T6.negro, T6.logo, T6.logo + 8], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
          {f >= T6.logo && f < T6.rebobina && (
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 46, color: C.blanco }}>
              <img src={staticFile("logos/trado blanco.svg")} style={{ width: 420, transform: `scale(${rebote(f, T6.logo)})` }} />
              <div style={{ textAlign: "center", fontSize: 76, fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.035em", padding: "0 40px" }}>
                {["La", "seguridad", "es", "parte", "del", "trato."].map((p, i) => {
                  const t = T6.logo + 14 + i * 5;
                  if (f < t) return null;
                  const k = rebote(f, t);
                  return <span key={p} style={{ display: "inline-block", margin: "0 0.12em", color: p === "trato." || p === "seguridad" ? DORADO : C.blanco, transform: `scale(${1 + 0.9 * (1 - k)})`, opacity: Math.min(1, k * 2) }}>{p}</span>;
                })}
              </div>
            </div>
          )}
          {/* barrido de rebobinado */}
          {rebobinando && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(15,20,36,0.35)" }}>
              {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: "absolute", left: ((i * 137 - f * 70) % 900) - 150, top: i * 80, width: 260 + (i % 3) * 90, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.55)" }} />)}
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 200, transform: `scale(${rebote(f, T6.rebobina)})` }}>⏪</div>
            </div>
          )}
          {/* bloqueo: la pantalla se apaga un poco */}
          {f >= T6.bloqueo && <div style={{ position: "absolute", inset: 0, background: "rgba(15,20,36,0.55)", opacity: suave(f, T6.bloqueo + 6, 8) }} />}
          {glitch && <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(0deg, rgba(229,72,77,0.35) 0 8px, transparent 8px 18px)`, transform: `translateX(${Math.sin(f * 5) * 20}px)` }} />}
        </div>
      </div>
      {muestraDedo1 && <div style={{ position: "absolute", left: 470, top: dedo1 + fuera1, fontSize: 210, transform: "rotate(-8deg)", filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }}>👆</div>}
      {muestraDedo2 && <div style={{ position: "absolute", left: 470, top: dedo2, fontSize: 210, transform: "rotate(-8deg)", filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }}>👆</div>}
    </AbsoluteFill>
  );
};

const Trato2: React.FC = () => {
  const f = useCurrentFrame();
  const tension = f < T6.negro;
  const latido = Math.max(0, Math.sin((f / (f < 90 ? 15 : 10)) * Math.PI)) ** 6;
  return (
    <AbsoluteFill style={{ background: tension ? "#0B0E1A" : FONDO, fontFamily: FUENTE, color: C.blanco, overflow: "hidden" }}>
      {!tension && <><Bokeh /><Nieve /></>}
      {f >= T6.logo && f < T6.rebobina + 10 && <div style={{ opacity: interpolate(f, [T6.rebobina, T6.rebobina + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}><Rayos en={T6.logo} x={540} y={900} r={620} /></div>}
      {tension && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, transparent 35%, rgba(229,72,77,${0.18 + 0.32 * latido}) 100%)` }} />}
      <Celular6 />
      {f >= T6.bloqueo + 4 && <AbsoluteFill style={{ background: "rgba(11,14,26,0.7)", opacity: suave(f, T6.bloqueo + 4, 8) }} />}
      {f < 124 && <div style={{ opacity: interpolate(f, [112, 124], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}><Golpe en={-3} y={150} cada={4} size={92} palabras={[{ t: "¿Le" }, { t: "transfieres?", color: DORADO }, { t: "😬" }]} /></div>}
      <Linea en={T6.rebobina} hasta={T6.bloqueo} y={190} size={60} fondo={DORADO} colorTexto={C.tinta}>Otra vez… pero con Trado 🔒</Linea>
      <Remate en={T6.bloqueo + 6} y={800} texto="SE FUE 👋" size={210} />
      <Linea en={T6.bloqueo + 20} y={190} size={54} fondo={DORADO} colorTexto={C.tinta}>Tus $420.000 siguen contigo 🎁</Linea>
      <Confeti en={T6.bloqueo + 6} x={540} y={900} n={80} semilla="trato2" />
      <Destello en={T6.corte} fuerza={0.7} />
      <Destello en={T6.logo} fuerza={0.4} />
      <Destello en={T6.bloqueo + 6} fuerza={0.35} />
      {/* sonido */}
      <Sequence durationInFrames={T6.corte}><Audio src={staticFile("sfx/musica_tension.wav")} volume={0.55} /></Sequence>
      {Array.from({ length: 10 }, (_, i) => <Sfx key={`t${i}`} nombre="tic" en={i * 15} vol={0.5} />)}
      {MSJ6A.map((m, i) => <Sfx key={`m${i}`} nombre={m.de === "yo" ? "msg_enviado" : "msg_recibido"} en={m.en} vol={0.7} />)}
      <Sfx nombre="golpe" en={52} vol={0.6} /><Sfx nombre="golpe" en={106} vol={0.7} /><Sfx nombre="pop" en={62} vol={0.5} />
      <Sfx nombre="whoosh_sube" en={86} vol={0.5} />
      <Sfx nombre="tachon" en={T6.corte} vol={0.9} /><Sfx nombre="golpe" en={T6.corte} vol={1} />
      <Sfx nombre="campanas" en={T6.logo} vol={0.8} /><Sfx nombre="brillo" en={T6.logo + 14} vol={0.6} />
      <Sfx nombre="whoosh_baja" en={T6.rebobina} vol={0.8} />
      <Sfx nombre="whoosh_sube" en={T6.chat + 4} vol={0.6} /><Sfx nombre="pop_agudo" en={T6.chat + 16} vol={0.6} />
      <Sfx nombre="pop" en={T6.tap} vol={0.7} />
      {MSJ6.filter((m) => m.en > 0).map((m, i) => <Sfx key={`n${i}`} nombre={m.de === "sistema" ? "fracaso" : m.de === "yo" ? "msg_enviado" : "msg_recibido"} en={m.en} vol={0.7} />)}
      <Sfx nombre="golpe" en={T6.bloqueo + 6} vol={1} /><Sfx nombre="brillo" en={T6.bloqueo + 20} vol={0.6} />
    </AbsoluteFill>
  );
};

export const NavidadTrato2: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0E1A" }}>
    <Sequence from={T6.logo}><Audio src={staticFile("sfx/musica_navidad.wav")} volume={0.8} /></Sequence>
    <Cadena escenas={[[T6.fin, <Trato2 />], [s(4), <Cierre frase={<>La seguridad es<br />parte del trato 🎄</>} />]]} />
  </AbsoluteFill>
);
