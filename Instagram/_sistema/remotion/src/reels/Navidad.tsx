import React from "react";
import { AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FUENTE, rebote, s, suave } from "../marca";
import { Destello, Sfx } from "../piezas/efectos";

// Tres reels navideños para anuncios (Meta), 100 % animados y con música propia
// (scripts/recursos/navidad.py). Gancho en el primer segundo, ~20 s, todo dentro de la zona segura.
//   NavidadRegalo:      compras un regalo por redes, transfieres y nunca llega antes del 24
//   NavidadEmprende:    vendes por encargo y te dicen "te pago cuando lo retire"
//   NavidadSenales:     3 señales antes de comprar regalos por redes
// Lo que se dice de Trado sale de cómo funciona hoy; la primera sala sin comisión hasta $250.000
// es PRIMERA_SALA_GRATIS_HASTA en src/lib/utils.ts de la app.

const NOCHE = "linear-gradient(180deg, #0F1424 0%, #1B2366 55%, #3B2AA8 100%)";
const DORADO = "#FCD34D";
const ROJO_NAVIDAD = "#E5484D";

// ---------- piezas comunes ----------

const Nieve: React.FC<{ cuantos?: number }> = ({ cuantos = 70 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: cuantos }, (_, i) => {
        const x = random(`x${i}`) * 1080, v = 1.2 + random(`v${i}`) * 2.6, t = 6 + random(`t${i}`) * 14;
        const y = ((f * v + random(`y${i}`) * 2100) % 2100) - 100;
        const vaiven = Math.sin((f + i * 13) / 26) * 18;
        return <div key={i} style={{ position: "absolute", left: x + vaiven, top: y, width: t, height: t, borderRadius: "50%", background: "rgba(255,255,255,0.85)", filter: t > 14 ? "blur(1.5px)" : undefined }} />;
      })}
    </AbsoluteFill>
  );
};

/** Guirnalda de luces arriba (dentro de la zona segura) */
const Luces: React.FC = () => {
  const f = useCurrentFrame();
  const colores = [DORADO, ROJO_NAVIDAD, "#7C9CFF", "#FFFFFF"];
  return (
    <svg width={1080} height={120} style={{ position: "absolute", left: 0, top: 230 }}>
      <path d="M0 30 Q 270 110 540 40 T 1080 40" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
      {Array.from({ length: 14 }, (_, i) => {
        const x = 40 + i * 76, y = 30 + 50 * Math.sin((i / 13) * Math.PI * 2 + 0.6) * 0.6 + 26;
        const on = (Math.floor(f / 8) + i) % 3 !== 0;
        return <circle key={i} cx={x} cy={y} r={13} fill={colores[i % 4]} opacity={on ? 1 : 0.3} style={{ filter: on ? `drop-shadow(0 0 10px ${colores[i % 4]})` : undefined }} />;
      })}
    </svg>
  );
};

const Texto: React.FC<{ en: number; y: number; size?: number; color?: string; children: React.ReactNode; fondo?: string; hasta?: number }> = ({ en, y, size = 92, color = C.blanco, children, fondo, hasta }) => {
  const f = useCurrentFrame();
  if (f < en || (hasta !== undefined && f >= hasta)) return null;
  const k = rebote(f, en);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.03em", color, textAlign: "center",
        background: fondo, padding: fondo ? "16px 34px" : 0, borderRadius: 34, boxShadow: fondo ? "0 20px 50px rgba(0,0,0,0.35)" : undefined,
        textShadow: fondo ? undefined : "0 8px 30px rgba(0,0,0,0.4)", transform: `scale(${1 + 0.6 * (1 - k)})`, opacity: Math.min(1, k * 2) }}>
        {children}
      </div>
    </div>
  );
};

const Burbuja: React.FC<{ en: number; mio?: boolean; children: React.ReactNode; gris?: boolean }> = ({ en, mio, children, gris }) => {
  const f = useCurrentFrame();
  if (f < en) return null;
  const k = rebote(f, en);
  return (
    <div style={{ alignSelf: mio ? "flex-end" : "flex-start", maxWidth: "82%", fontFamily: FUENTE, fontSize: 46, fontWeight: 700, lineHeight: 1.22, padding: "22px 30px",
      borderRadius: mio ? "32px 32px 10px 32px" : "32px 32px 32px 10px", background: gris ? "transparent" : mio ? "#DCF8C6" : C.blanco,
      color: gris ? "rgba(255,255,255,0.75)" : C.tinta, boxShadow: gris ? undefined : "0 12px 30px rgba(0,0,0,0.25)",
      transform: `scale(${k})`, transformOrigin: mio ? "right bottom" : "left bottom" }}>
      {children}
    </div>
  );
};

const Chat: React.FC<{ nombre: string; y?: number; children: React.ReactNode }> = ({ nombre, y = 420, children }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ alignSelf: "center", fontFamily: FUENTE, fontSize: 34, fontWeight: 800, color: "rgba(255,255,255,0.8)", background: "rgba(255,255,255,0.12)", borderRadius: 999, padding: "8px 26px" }}>{nombre}</div>
    {children}
  </div>
);

type Estado = "creada" | "retenido" | "liberado" | "reportado";
const ESTADO: Record<Estado, { texto: string; fondo: string; color: string }> = {
  creada: { texto: "Esperando el pago", fondo: "#EEF0F7", color: "#5B6075" },
  retenido: { texto: "🔒 Pago retenido", fondo: C.azul, color: C.blanco },
  liberado: { texto: "✓ Pago liberado", fondo: C.violeta, color: C.blanco },
  reportado: { texto: "⚠ Reportado · la plata no se mueve", fondo: C.naranjo, color: C.tinta },
};
/** Sala de Trado (tarjeta genérica de la app) con un estado que cambia en el tiempo */
const Sala: React.FC<{ y: number; titulo: string; monto: string; estados: [number, Estado][]; en?: number }> = ({ y, titulo, monto, estados, en = 0 }) => {
  const f = useCurrentFrame();
  if (f < en) return null;
  let e: Estado = estados[0][1], desde = estados[0][0];
  for (const [t, est] of estados) if (f >= t) { e = est; desde = t; }
  const k = rebote(f, en), pulso = rebote(f, desde);
  return (
    <div style={{ position: "absolute", left: 150, right: 150, top: y, background: C.blanco, borderRadius: 44, overflow: "hidden", fontFamily: FUENTE, boxShadow: "0 30px 80px rgba(0,0,0,0.45)", transform: `scale(${k})` }}>
      <div style={{ background: "linear-gradient(135deg, #2230C2, #4B35D6 55%, #7C3AED)", padding: "22px 34px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <img src={staticFile("logos/trado blanco.svg")} style={{ height: 44 }} />
        <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "0.12em", color: "rgba(255,255,255,0.85)" }}>SALA PROTEGIDA</span>
      </div>
      <div style={{ padding: "26px 34px 34px" }}>
        <div style={{ fontSize: 36, fontWeight: 700, color: "#5B6075" }}>{titulo}</div>
        <div style={{ fontSize: 76, fontWeight: 800, color: C.tinta, letterSpacing: "-0.03em" }}>{monto}</div>
        <div style={{ marginTop: 16, borderRadius: 22, padding: "16px 20px", textAlign: "center", fontSize: 38, fontWeight: 800, background: ESTADO[e].fondo, color: ESTADO[e].color, transform: `scale(${0.85 + 0.15 * pulso})` }}>{ESTADO[e].texto}</div>
      </div>
    </div>
  );
};

/** Calendario de diciembre que avanza día a día */
const Calendario: React.FC<{ y: number; dias: [number, number][]; triste?: number }> = ({ y, dias, triste }) => {
  const f = useCurrentFrame();
  let d = dias[0][1], desde = dias[0][0];
  for (const [t, dia] of dias) if (f >= t) { d = dia; desde = t; }
  const giro = interpolate(f, [desde, desde + 6], [90, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 340, width: 400, top: y, borderRadius: 40, overflow: "hidden", background: C.blanco, fontFamily: FUENTE, boxShadow: "0 30px 70px rgba(0,0,0,0.45)" }}>
      <div style={{ background: ROJO_NAVIDAD, color: C.blanco, textAlign: "center", fontSize: 44, fontWeight: 800, padding: "14px 0", letterSpacing: "0.1em" }}>DICIEMBRE</div>
      <div style={{ textAlign: "center", fontSize: 200, fontWeight: 800, color: C.tinta, lineHeight: 1.1, transform: `rotateX(${giro}deg)` }}>{d}</div>
      {triste !== undefined && f >= triste && <div style={{ position: "absolute", right: 20, bottom: 14, fontSize: 80, transform: `scale(${rebote(f, triste)})` }}>😢</div>}
    </div>
  );
};

/** Cierre de los tres: logo, frase y "Regístrate gratis" */
const Cierre: React.FC<{ frase: React.ReactNode }> = ({ frase }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #2230C2 0%, #4B35D6 55%, #7C3AED 100%)", fontFamily: FUENTE, color: C.blanco }}>
      <Nieve cuantos={45} />
      <Luces />
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center" }}>
        <img src={staticFile("logos/trado blanco.svg")} style={{ height: 190, transform: `scale(${rebote(f, 0)})` }} />
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 720, textAlign: "center", fontSize: 66, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.02em", opacity: suave(f, 6) }}>{frase}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center" }}>
        <div style={{ background: C.blanco, color: C.azul, fontSize: 52, fontWeight: 800, borderRadius: 999, padding: "22px 54px", boxShadow: "0 20px 50px rgba(0,0,0,0.3)", transform: `scale(${rebote(f, 14)})` }}>Regístrate gratis en trado.cl</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontSize: 40, fontWeight: 700, color: "rgba(255,255,255,0.9)", opacity: suave(f, 26) }}>🎁 Tu primera sala va sin comisión</div>
      <Sfx nombre="campanas" en={0} vol={0.7} />
      <Sfx nombre="brillo" en={14} vol={0.5} />
    </AbsoluteFill>
  );
};

const Musica: React.FC = () => <Audio src={staticFile("sfx/musica_navidad.wav")} volume={0.32} />;

// ---------- Reel 1: el regalo que nunca llegó ----------

const R1 = { gancho: s(3.2), chat: s(7.6), trado: s(7), cierre: s(3.8) };
export const DURACION_REGALO = R1.gancho + R1.chat + R1.trado + R1.cierre;

export const NavidadRegalo: React.FC<{ musica?: boolean }> = ({ musica = true }) => {
  const a = R1.gancho, b = a + R1.chat, c = b + R1.trado;
  return (
    <AbsoluteFill style={{ background: NOCHE }}>
      {musica && <Musica />}
      <Sequence durationInFrames={a}>
        <AbsoluteFill style={{ background: NOCHE }}>
          <Nieve /><Luces />
          <Texto en={0} y={520} size={180}>🎁</Texto>
          <Texto en={6} y={760} size={84}>Compraste el regalo<br />por Instagram…</Texto>
          <Texto en={s(1.6)} y={1020} size={110} color={DORADO}>…y nunca llegó.</Texto>
          <Sfx nombre="campanas" en={0} vol={0.5} /><Sfx nombre="golpe" en={s(1.6)} vol={0.7} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={a} durationInFrames={R1.chat}>
        <AbsoluteFill style={{ background: NOCHE }}>
          <Nieve cuantos={40} />
          <Chat nombre="🛍️ Tienda de regalos">
            <Burbuja en={6} mio>¿Me llega antes del 24? 🎄</Burbuja>
            <Burbuja en={s(1.1)}>¡Sí! Transfiere hoy y sale mañana 🚚</Burbuja>
            <Burbuja en={s(2.1)} mio>Listo, ya transferí 🙌</Burbuja>
          </Chat>
          <Calendario y={1010} dias={[[0, 20], [s(3.2), 21], [s(3.9), 22], [s(4.6), 23], [s(5.3), 24]]} triste={s(5.9)} />
          <Texto en={s(3.2)} hasta={s(5.3)} y={1430} size={46} color="rgba(255,255,255,0.85)">📦 "Va en camino"… 👀</Texto>
          <Texto en={s(5.5)} y={1420} size={58} color={DORADO}>24 de diciembre. Sin regalo.</Texto>
          <Sfx nombre="msg_enviado" en={6} /><Sfx nombre="msg_recibido" en={s(1.1)} /><Sfx nombre="msg_enviado" en={s(2.1)} />
          {[3.2, 3.9, 4.6, 5.3].map((t) => <Sfx key={t} nombre="tic" en={s(t)} vol={0.7} />)}
          <Sfx nombre="fracaso" en={s(5.9)} vol={0.6} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={b} durationInFrames={R1.trado}>
        <AbsoluteFill style={{ background: NOCHE }}>
          <Nieve cuantos={40} /><Luces />
          <Texto en={0} y={380} size={78}>Con <span style={{ color: DORADO }}>Trado</span>, la plata<br />espera al regalo.</Texto>
          <Sala y={640} titulo="Regalo · Audífonos inalámbricos" monto="$59.990" en={8} estados={[[8, "creada"], [s(1.4), "retenido"], [s(4.2), "liberado"]]} />
          <Texto en={s(1.4)} hasta={s(2.8)} y={1180} size={50}>Pagas, pero no le llega al vendedor</Texto>
          <Texto en={s(2.8)} hasta={s(4.2)} y={1180} size={50}>Si no llega, lo reportas y no se mueve</Texto>
          <Texto en={s(4.2)} y={1180} size={50} color={DORADO}>Llega el regalo, confirmas y recién ahí se libera 🎁</Texto>
          <Sfx nombre="whoosh_sube" en={0} vol={0.5} /><Sfx nombre="candado" en={s(1.4)} vol={0.8} /><Sfx nombre="brillo" en={s(4.2)} vol={0.7} />
          <Destello en={s(4.2)} fuerza={0.25} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={c} durationInFrames={R1.cierre}>
        <Cierre frase={<>Esta Navidad, compra regalos<br />por redes sin miedo.</>} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------- Reel 2: emprendedores, "te pago cuando lo retire" ----------

const R2 = { gancho: s(3), chat: s(7.4), trado: s(6.8), cierre: s(3.8) };
export const DURACION_EMPRENDE = R2.gancho + R2.chat + R2.trado + R2.cierre;

export const NavidadEmprende: React.FC<{ musica?: boolean }> = ({ musica = true }) => {
  const a = R2.gancho, b = a + R2.chat, c = b + R2.trado;
  return (
    <AbsoluteFill style={{ background: NOCHE }}>
      {musica && <Musica />}
      <Sequence durationInFrames={a}>
        <AbsoluteFill style={{ background: NOCHE }}>
          <Nieve /><Luces />
          <Texto en={0} y={500} size={190}>🎄🍞</Texto>
          <Texto en={6} y={760} size={80}>¿Vendes por encargo<br />esta Navidad?</Texto>
          <Texto en={s(1.5)} y={1010} size={68} color={DORADO} fondo="rgba(15,20,36,0.55)">Ojo con este mensaje 👇</Texto>
          <Sfx nombre="campanas" en={0} vol={0.5} /><Sfx nombre="golpe" en={s(1.5)} vol={0.6} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={a} durationInFrames={R2.chat}>
        <AbsoluteFill style={{ background: NOCHE }}>
          <Nieve cuantos={40} />
          <Chat nombre="💬 Cliente nuevo">
            <Burbuja en={6}>Hola! Quiero 10 pan de pascua para el 23 🎄</Burbuja>
            <Burbuja en={s(1.2)} mio>¡Dale! Son $80.000, pido el pago antes 🙂</Burbuja>
            <Burbuja en={s(2.4)}>¿Te pago cuando los retire? Te juro que soy de confianza 🙏</Burbuja>
            <Burbuja en={s(3.8)} mio>Bueno, ya…</Burbuja>
          </Chat>
          <Texto en={s(4.6)} y={1180} size={50} color="rgba(255,255,255,0.85)">23 dic · 18:00… 19:00… 20:00…</Texto>
          <Texto en={s(5.7)} y={1320} size={60} color={DORADO}>Nadie vino. Visto ✓✓</Texto>
          <Sfx nombre="msg_recibido" en={6} /><Sfx nombre="msg_enviado" en={s(1.2)} /><Sfx nombre="msg_recibido" en={s(2.4)} /><Sfx nombre="msg_enviado" en={s(3.8)} />
          <Sfx nombre="tic" en={s(4.6)} vol={0.6} /><Sfx nombre="grillos" en={s(5.2)} vol={0.5} /><Sfx nombre="fracaso" en={s(5.7)} vol={0.6} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={b} durationInFrames={R2.trado}>
        <AbsoluteFill style={{ background: NOCHE }}>
          <Nieve cuantos={40} /><Luces />
          <Texto en={0} y={380} size={76}>Con <span style={{ color: DORADO }}>Trado</span>, cobras<br />antes de hornear.</Texto>
          <Sala y={640} titulo="10 pan de pascua · retiro el 23" monto="$80.000" en={8} estados={[[8, "creada"], [s(1.4), "retenido"], [s(4), "liberado"]]} />
          <Texto en={s(1.4)} hasta={s(4)} y={1180} size={50}>Ves «Pago retenido» antes de comprar los ingredientes</Texto>
          <Texto en={s(4)} y={1180} size={50} color={DORADO}>Entregas y la plata te llega a ti 🎄</Texto>
          <Sfx nombre="whoosh_sube" en={0} vol={0.5} /><Sfx nombre="candado" en={s(1.4)} vol={0.8} /><Sfx nombre="brillo" en={s(4)} vol={0.7} />
          <Destello en={s(4)} fuerza={0.25} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={c} durationInFrames={R2.cierre}>
        <Cierre frase={<>Esta Navidad, que tus<br />encargos se paguen.</>} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------- Reel 3: 3 señales antes de comprar regalos por redes ----------

const R3 = { gancho: s(2.8), senales: s(10.2), truco: s(4.6), cierre: s(3.8) };
export const DURACION_SENALES = R3.gancho + R3.senales + R3.truco + R3.cierre;

const SENALES: { emoji: string; titulo: string; texto: string }[] = [
  { emoji: "💸", titulo: "Precio de ganga", texto: "«Liquidación de Navidad» a la mitad de lo que cuesta" },
  { emoji: "⏰", titulo: "Apuro", texto: "«Quedan 2, transfiere hoy para que llegue el 24»" },
  { emoji: "🆕", titulo: "Perfil nuevo", texto: "La cuenta se abrió en diciembre y no tiene reseñas" },
];

export const NavidadSenales: React.FC<{ musica?: boolean }> = ({ musica = true }) => {
  const a = R3.gancho, b = a + R3.senales, c = b + R3.truco;
  const paso = R3.senales / 3;
  return (
    <AbsoluteFill style={{ background: NOCHE }}>
      {musica && <Musica />}
      <Sequence durationInFrames={a}>
        <AbsoluteFill style={{ background: NOCHE }}>
          <Nieve /><Luces />
          <Texto en={0} y={540} size={96}>¿Vas a comprar regalos<br />por redes?</Texto>
          <Texto en={s(1.2)} y={860} size={84} color={DORADO}>3 señales de estafa 🚩</Texto>
          <Sfx nombre="campanas" en={0} vol={0.5} /><Sfx nombre="golpe" en={s(1.2)} vol={0.6} />
        </AbsoluteFill>
      </Sequence>
      {SENALES.map((sn, i) => (
        <Sequence key={i} from={a + i * paso} durationInFrames={paso}>
          <Senal n={i + 1} {...sn} />
        </Sequence>
      ))}
      <Sequence from={b} durationInFrames={R3.truco}>
        <AbsoluteFill style={{ background: NOCHE }}>
          <Nieve cuantos={40} /><Luces />
          <Texto en={0} y={420} size={56} color={DORADO}>EL TRUCO 🎄</Texto>
          <Texto en={6} y={540} size={80}>Proponle pagar<br />con Trado.</Texto>
          <Texto en={s(1.6)} y={850} size={58} fondo={C.blanco} color={C.tinta}>✅ El que vende de verdad acepta</Texto>
          <Texto en={s(2.6)} y={1030} size={58} fondo={C.blanco} color={C.tinta}>🚩 El estafador inventa una excusa</Texto>
          <Sfx nombre="whoosh_sube" en={0} vol={0.5} /><Sfx nombre="brillo" en={s(1.6)} vol={0.6} /><Sfx nombre="golpe" en={s(2.6)} vol={0.6} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={c} durationInFrames={R3.cierre}>
        <Cierre frase={<>La plata queda retenida<br />hasta que llega el regalo.</>} />
      </Sequence>
    </AbsoluteFill>
  );
};

const Senal: React.FC<{ n: number; emoji: string; titulo: string; texto: string }> = ({ n, emoji, titulo, texto }) => {
  const f = useCurrentFrame();
  const entra = interpolate(f, [0, 10], [1, 0], { extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 });
  return (
    <AbsoluteFill style={{ background: NOCHE, fontFamily: FUENTE, color: C.blanco }}>
      <Nieve cuantos={40} /><Luces />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", gap: 18 }}>
        {[1, 2, 3].map((k) => (
          <div key={k} style={{ width: 80, height: 16, borderRadius: 8, background: k <= n ? DORADO : "rgba(255,255,255,0.25)" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 110, right: 110, top: 470, transform: `translateX(${entra * 1100}px) rotate(${-2 + entra * 6}deg)`,
        background: C.blanco, color: C.tinta, borderRadius: 50, padding: "60px 50px", textAlign: "center", boxShadow: "0 40px 90px rgba(0,0,0,0.45)" }}>
        <div style={{ position: "absolute", left: -26, top: -36, width: 110, height: 110, borderRadius: "50%", background: ROJO_NAVIDAD, color: C.blanco, fontSize: 64, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>{n}</div>
        <div style={{ fontSize: 180, transform: `scale(${rebote(f, 6)})` }}>{emoji}</div>
        <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 10 }}>🚩 {titulo}</div>
        <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.25, marginTop: 24, color: "#3A4160", opacity: suave(f, 14) }}>{texto}</div>
      </div>
      <Sfx nombre="whoosh_sube" en={0} vol={0.5} /><Sfx nombre="pop" en={6} vol={0.7} />
    </AbsoluteFill>
  );
};
