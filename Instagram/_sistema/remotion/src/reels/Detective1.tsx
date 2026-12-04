import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, DEGRADADO, FUENTE, OSCURO, rebote, s, suave } from "../marca";
import { Destello, Sfx } from "../piezas/efectos";

// «Detective de Marketplace», capítulo 1: tres publicaciones recreadas (nada real: nombres,
// fotos y perfiles inventados, con una tarjeta genérica que no copia la interfaz de ninguna app).
// Se marcan las red flags, se da el veredicto y se cierra con el truco: proponer pagar con Trado.
// 100 % animado, sin grabación. Música y efectos propios (npm run sfx).

const HOOK = s(3), P1 = s(8.4), P2 = s(7.8), P3 = s(8.6), TRUCO = s(8.8), CIERRE = s(4.6);
export const DURACION = HOOK + P1 + P2 + P3 + TRUCO + CIERRE;

// ---------- piezas ----------

type Pub = {
  emoji: string; fondo: string; marcaAgua?: string;
  precio: string; titulo: string; lugar: string;
  vendedor: string; inicial: string; desde: string; valoraciones: string;
  descripcion: string;
};

// Posiciones dentro de la tarjeta (px, antes de escalar), para dibujar los círculos encima
const ZONAS = {
  foto: { x: 40, y: 40, w: 840, h: 500 },
  precio: { x: 30, y: 568, w: 420, h: 100 },
  vendedor: { x: 30, y: 808, w: 860, h: 120 },
  descripcion: { x: 30, y: 950, w: 860, h: 170 },
};

/** Parte de atrás de un iPhone, dibujada (el emoji de Windows parece una tablet) */
const IPhone: React.FC = () => (
  <svg width={250} height={430} viewBox="0 0 250 430" style={{ filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.3))" }}>
    <defs><linearGradient id="ti" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7C7F88" /><stop offset="0.5" stopColor="#4D5059" /><stop offset="1" stopColor="#2F3138" /></linearGradient></defs>
    <rect x="5" y="5" width="240" height="420" rx="42" fill="url(#ti)" stroke="#9A9DA6" strokeWidth="6" />
    <rect x="22" y="22" width="118" height="128" rx="30" fill="#3A3C44" stroke="#5A5D66" strokeWidth="3" />
    {[[54, 56], [54, 116], [106, 86]].map(([x, y], i) => (
      <g key={i}><circle cx={x} cy={y} r="24" fill="#16171B" stroke="#6B6E77" strokeWidth="4" /><circle cx={x} cy={y} r="11" fill="#2A3350" /><circle cx={x - 4} cy={y - 4} r="3.5" fill="#8EA0D6" /></g>
    ))}
    <circle cx="122" cy="132" r="7" fill="#E9E3C8" />
  </svg>
);

const Tarjeta: React.FC<{ p: Pub }> = ({ p }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 920, height: 1160, background: C.blanco, borderRadius: 44, overflow: "hidden", fontFamily: FUENTE, color: C.tinta, boxShadow: "0 40px 90px rgba(0,0,0,0.45)" }}>
    <div style={{ position: "absolute", left: 40, top: 40, width: 840, height: 500, borderRadius: 30, background: p.fondo, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 300, overflow: "hidden" }}>
      {p.emoji === "iphone" ? <IPhone /> : <span style={{ filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.25))" }}>{p.emoji}</span>}
      {p.marcaAgua && (
        <span style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontSize: 76, fontWeight: 800, color: "rgba(255,255,255,0.62)", textShadow: "0 2px 10px rgba(0,0,0,0.25)", letterSpacing: "0.02em", transform: "rotate(-14deg)" }}>{p.marcaAgua}</span>
      )}
      <span style={{ position: "absolute", left: 26, top: 24, fontSize: 30, fontWeight: 700, color: C.blanco, background: "rgba(15,20,36,0.55)", borderRadius: 999, padding: "6px 18px" }}>1 / 5</span>
    </div>
    <div style={{ position: "absolute", left: 40, top: 572, fontSize: 84, fontWeight: 800, letterSpacing: "-0.03em" }}>{p.precio}</div>
    <div style={{ position: "absolute", left: 40, top: 676, fontSize: 42, fontWeight: 700 }}>{p.titulo}</div>
    <div style={{ position: "absolute", left: 40, top: 738, fontSize: 32, fontWeight: 600, color: C.gris }}>📍 {p.lugar} · publicado hace 2 h</div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 798, height: 2, background: C.linea }} />
    <div style={{ position: "absolute", left: 40, top: 826, display: "flex", alignItems: "center", gap: 24 }}>
      <div style={{ width: 92, height: 92, borderRadius: "50%", background: "#D9DCEA", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, color: "#5B6075" }}>{p.inicial}</div>
      <div>
        <div style={{ fontSize: 40, fontWeight: 800 }}>{p.vendedor}</div>
        <div style={{ fontSize: 30, fontWeight: 600, color: C.gris, marginTop: 4 }}>{p.desde} · {p.valoraciones}</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 960, fontSize: 30, fontWeight: 600, color: C.gris }}>Descripción</div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 1004, fontSize: 36, fontWeight: 600, lineHeight: 1.3 }}>{p.descripcion}</div>
  </div>
);

/** Círculo naranjo que se dibuja alrededor de una zona de la tarjeta */
const Circulo: React.FC<{ zona: keyof typeof ZONAS; en: number; color?: string }> = ({ zona, en, color = C.naranjo }) => {
  const f = useCurrentFrame();
  if (f < en) return null;
  const z = ZONAS[zona];
  const k = interpolate(f, [en, en + 10], [0, 1], { extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 });
  const rx = z.w / 2 + 26, ry = z.h / 2 + 22;
  const largo = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  return (
    <svg style={{ position: "absolute", left: z.x - 30, top: z.y - 26, overflow: "visible" }} width={z.w + 60} height={z.h + 52}>
      <ellipse cx={z.w / 2 + 30} cy={z.h / 2 + 26} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round"
        strokeDasharray={largo} strokeDashoffset={largo * (1 - k)} transform={`rotate(-3 ${z.w / 2 + 30} ${z.h / 2 + 26})`} />
    </svg>
  );
};

/** Sello del veredicto */
const Sello: React.FC<{ en: number; texto: string; color: string }> = ({ en, texto, color }) => {
  const f = useCurrentFrame();
  if (f < en) return null;
  const k = rebote(f, en);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", zIndex: 5 }}>
      <div style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: 118, color, border: `14px solid ${color}`, borderRadius: 36, padding: "6px 40px", background: "rgba(255,255,255,0.94)",
        transform: `scale(${1 + 1.6 * (1 - k)}) rotate(-9deg)`, opacity: Math.min(1, k * 2), boxShadow: "0 30px 70px rgba(0,0,0,0.35)", letterSpacing: "-0.02em" }}>
        {texto}
      </div>
    </div>
  );
};

/** Línea de explicación abajo (dentro de la zona segura) */
const Pista: React.FC<{ en: number; hasta: number; texto: string; icono?: string }> = ({ en, hasta, texto, icono = "🚩" }) => {
  const f = useCurrentFrame();
  if (f < en || f >= hasta) return null;
  const k = rebote(f, en);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1330, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: 50, lineHeight: 1.18, color: C.tinta, background: C.blanco, borderRadius: 30, padding: "22px 34px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.35)", transform: `translateY(${(1 - k) * 60}px)`, opacity: Math.min(1, k * 2), textAlign: "center" }}>
        {icono} {texto}
      </div>
    </div>
  );
};

const Cabecera: React.FC<{ texto: string }> = ({ texto }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: 36, letterSpacing: "0.08em", color: C.blanco, background: "rgba(255,255,255,0.14)", border: "3px solid rgba(255,255,255,0.35)", borderRadius: 999, padding: "10px 30px" }}>
      {texto}
    </div>
  </div>
);

/** Lleva un valor por una serie de puntos clave (cuadro, valor) con transiciones suaves de `t` cuadros */
const porTramos = (f: number, claves: [number, number][], t = 12) => {
  let v = claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    const [en, val] = claves[i];
    const prev = claves[i - 1][1];
    v = interpolate(f, [en, en + t], [prev, val], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 });
    if (f < en) { v = prev; break; }
  }
  return v;
};

const BASE = 0.86, ACERCA = 1.32;
// Dónde queda cada cosa en pantalla: la tarjeta parte en (80, 310) y la zona marcada se lleva a (540, 780)
const vista = (zona?: keyof typeof ZONAS) => {
  if (!zona) return { sc: BASE, tx: (920 - 920 * BASE) / 2, ty: 0 };
  const z = ZONAS[zona];
  const sc = BASE * ACERCA, cx = z.x + z.w / 2, cy = z.y + z.h / 2;
  return { sc, tx: 540 - 80 - sc * cx, ty: 780 - 310 - sc * cy };
};

/** Una publicación revisada: entra barriendo, la cámara va a cada red flag, cae el sello con un sacudón y sale barriendo */
const Revision: React.FC<{ p: Pub; n: number; marcas: { zona: keyof typeof ZONAS; en: number; texto: string; icono?: string }[]; sello: { en: number; texto: string; color: string }; remate?: { en: number; texto: string }; dur: number; estafas: number }> = ({ p, n, marcas, sello, remate, dur, estafas }) => {
  const f = useCurrentFrame();
  // Cámara: vista completa → cada zona marcada → vista completa para el sello
  const tramos = [{ en: 0, v: vista() }, ...marcas.map((m) => ({ en: m.en - 4, v: vista(m.zona) })), { en: sello.en - 8, v: vista() }];
  const cam = (k: "sc" | "tx" | "ty") => porTramos(f, tramos.map((t) => [t.en, t.v[k]] as [number, number]), 14);
  // Barrido de entrada y salida
  const entra = interpolate(f, [0, 10], [1, 0], { extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 3 });
  const sale = interpolate(f, [dur - 8, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x });
  const dx = entra * 1150 - sale * 1150;
  // Sacudón al caer el sello
  const sac = f >= sello.en && f < sello.en + 12 ? (1 - (f - sello.en) / 12) * 22 : 0;
  const shx = sac * Math.sin(f * 2.7), shy = sac * Math.cos(f * 3.3);
  // Deriva lenta todo el rato, para que nunca quede quieto
  const deriva = 1 + 0.015 * Math.sin(f / 22);
  const halladas = estafas + (sello.color === C.naranjo && f >= sello.en ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: OSCURO, transform: `translate(${shx}px, ${shy}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", gap: 18, zIndex: 6 }}>
        <div style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: 34, letterSpacing: "0.06em", color: C.blanco, background: "rgba(255,255,255,0.14)", border: "3px solid rgba(255,255,255,0.35)", borderRadius: 999, padding: "10px 26px" }}>🔍 PUBLICACIÓN {n} DE 3</div>
        <div style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: 34, color: C.tinta, background: "#FCD34D", borderRadius: 999, padding: "10px 26px",
          transform: `scale(${halladas > estafas ? 1 + 0.35 * (1 - rebote(f, sello.en)) : 1})` }}>🚩 {halladas}/2 estafas</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 310, width: 920, height: 1160, transformOrigin: "0 0",
        transform: `translate(${cam("tx") + dx}px, ${cam("ty")}px) scale(${cam("sc") * deriva})` }}>
        <Tarjeta p={p} />
        {marcas.map((m, i) => <Circulo key={i} zona={m.zona} en={m.en} color={sello.color} />)}
      </div>
      <div style={{ transform: `translateX(${dx}px)` }}>
        <Sello {...sello} />
        {marcas.map((m, i) => <Pista key={i} en={m.en} hasta={marcas[i + 1]?.en ?? sello.en} texto={m.texto} icono={m.icono} />)}
        {remate && <Pista en={remate.en} hasta={dur} texto={remate.texto} icono="🤔" />}
      </div>
      <Sfx nombre="whoosh_sube" en={0} vol={0.6} />
      {marcas.map((m, i) => <Sfx key={i} nombre="pop" en={m.en} vol={0.7} />)}
      <Sfx nombre={sello.color === C.naranjo ? "golpe" : "pregunta"} en={sello.en} vol={0.8} />
      <Sfx nombre="whoosh_baja" en={dur - 8} vol={0.4} />
      <Destello en={sello.en} fuerza={0.3} />
    </AbsoluteFill>
  );
};

// ---------- escenas ----------

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const miniaturas = ["👟", "🎮", "🚲", "💻", "🎧", "⌚"];
  return (
    <AbsoluteFill style={{ background: DEGRADADO, fontFamily: FUENTE, color: C.blanco }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", gap: 30, justifyContent: "center", transform: `translateX(${interpolate(f, [0, HOOK], [260, -260])}px)` }}>
        {miniaturas.map((e, i) => (
          <div key={i} style={{ width: 230, height: 230, borderRadius: 34, background: C.blanco, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 130, boxShadow: "0 20px 50px rgba(0,0,0,0.3)", transform: `scale(${rebote(f, i)})` }}>{e}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 640, textAlign: "center" }}>
        <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: "0.1em", opacity: suave(f, 2) }}>🔍 DETECTIVE DE MARKETPLACE</div>
        <div style={{ fontSize: 112, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.04em", marginTop: 40, whiteSpace: "nowrap", transform: `scale(${rebote(f, 8)})` }}>3 publicaciones.</div>
        <div style={{ fontSize: 112, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.04em", marginTop: 20, color: "#FCD34D", whiteSpace: "nowrap", transform: `scale(${rebote(f, 22)})` }}>2 son estafa.</div>
        <div style={{ fontSize: 76, fontWeight: 800, marginTop: 60, opacity: suave(f, 42, 8), transform: `scale(${rebote(f, 42)})` }}>¿Cuáles? 👀</div>
      </div>
      <Sfx nombre="whoosh_sube" en={0} vol={0.7} />
      <Sfx nombre="golpe" en={8} vol={0.6} />
      <Sfx nombre="golpe" en={22} vol={0.7} />
      <Sfx nombre="pregunta" en={42} vol={0.7} />
    </AbsoluteFill>
  );
};

const P_IPHONE: Pub = {
  emoji: "iphone", fondo: "linear-gradient(160deg, #E9EBF5, #C9CDE0)",
  precio: "$380.000", titulo: "iPhone 15 Pro 256 GB, nuevo sellado", lugar: "Antofagasta",
  vendedor: "Celulares Import CL", inicial: "C", desde: "Se unió este mes", valoraciones: "Sin valoraciones",
  descripcion: "Nuevo en caja. Solo transferencia, envío a todo Chile. Tengo varios interesados.",
};
const P_ZAPAS: Pub = {
  emoji: "👟", fondo: "linear-gradient(160deg, #FFE3D3, #F7B89A)", marcaAgua: "© tiendaoriginal",
  precio: "$45.000", titulo: "Jordan 1 Retro talla 42, originales", lugar: "Concepción",
  vendedor: "Sneakers Outlet", inicial: "S", desde: "Se unió hace 3 días", valoraciones: "Sin valoraciones",
  descripcion: "Originales con caja. Quedan pocas tallas. Pago por transferencia y te las mando altiro.",
};
const P_PLAY: Pub = {
  emoji: "🎮", fondo: "linear-gradient(160deg, #DCEBFF, #A9C6F5)",
  precio: "$420.000", titulo: "PlayStation 5 con 2 controles", lugar: "Ñuñoa",
  vendedor: "Camila R.", inicial: "C", desde: "Se unió en 2019", valoraciones: "★ 4,9 (37)",
  descripcion: "Casi no la uso, está impecable. Me transfieres y te la envío.",
};

const Truco: React.FC = () => {
  const f = useCurrentFrame();
  const Bur: React.FC<{ en: number; texto: string; mio?: boolean; gris?: boolean }> = ({ en, texto, mio, gris }) => {
    if (f < en) return null;
    const k = rebote(f, en);
    return (
      <div style={{ alignSelf: mio ? "flex-end" : "flex-start", maxWidth: "86%", fontSize: 40, fontWeight: 700, lineHeight: 1.2, padding: "18px 26px",
        borderRadius: mio ? "28px 28px 8px 28px" : "28px 28px 28px 8px", background: mio ? "#DCF8C6" : gris ? "transparent" : C.blanco,
        color: gris ? "rgba(255,255,255,0.7)" : C.tinta, transform: `scale(${k})`, transformOrigin: mio ? "right bottom" : "left bottom" }}>{texto}</div>
    );
  };
  const Panel: React.FC<{ x: number; desde: number; nombre: string; ok: boolean; en: number; children: React.ReactNode }> = ({ x, desde, nombre, ok, en, children }) => (
    <div style={{ position: "absolute", left: x, top: 640, transform: `translateX(${(1 - rebote(f, desde < 0 ? 0 : s(2.6))) * desde * 700}px) rotate(${f >= en ? (ok ? -2 : 2) : 0}deg)`, width: 470, height: 600, borderRadius: 40, background: "rgba(255,255,255,0.1)", border: `5px solid ${f >= en ? (ok ? C.verde : C.naranjo) : "rgba(255,255,255,0.25)"}`, padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.blanco }}>{nombre}</div>
      {children}
      {f >= en && <div style={{ position: "absolute", right: -28, top: -40, fontSize: 96, transform: `scale(${rebote(f, en)}) rotate(10deg)` }}>{ok ? "✅" : "🚩"}</div>}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: OSCURO, fontFamily: FUENTE, color: C.blanco }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 260, textAlign: "center" }}>
        <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: "0.1em", color: "#FCD34D", transform: `scale(${rebote(f, 0)})` }}>EL TRUCO</div>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em", marginTop: 18, opacity: suave(f, 4) }}>Proponle pagar con<br />la plata retenida 🔒</div>
      </div>
      <Panel x={50} desde={-1} nombre="Camila R. · Play" ok en={s(2.9)}>
        <Bur en={s(0.9)} mio texto="¿La pagamos por Trado?" />
        <Bur en={s(2)} texto="¡Dale! Mándame la sala 👍" />
      </Panel>
      <Panel x={560} desde={1} nombre="Celulares Import · iPhone" ok={false} en={s(5.3)}>
        <Bur en={s(3.2)} mio texto="¿Lo pagamos por Trado?" />
        <Bur en={s(4.1)} texto="No, solo transferencia 🙅" />
        <Bur en={s(4.8)} gris texto="Visto ✓✓" />
      </Panel>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1310, textAlign: "center", fontSize: 54, fontWeight: 800, lineHeight: 1.2, opacity: suave(f, s(6.1)), transform: `scale(${0.7 + 0.3 * rebote(f, s(6.1))})` }}>
        El que vende de verdad acepta.<br /><span style={{ color: "#FCD34D" }}>El estafador inventa una excusa.</span>
      </div>
      <Sfx nombre="whoosh_sube" en={0} vol={0.6} />
      <Sfx nombre="msg_enviado" en={s(0.9)} /><Sfx nombre="msg_recibido" en={s(2)} />
      <Sfx nombre="brillo" en={s(2.9)} vol={0.7} />
      <Sfx nombre="msg_enviado" en={s(3.2)} /><Sfx nombre="msg_recibido" en={s(4.1)} />
      <Sfx nombre="golpe" en={s(5.3)} vol={0.7} />
      <Sfx nombre="pop_grave" en={s(6.1)} vol={0.6} />
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: DEGRADADO, fontFamily: FUENTE, color: C.blanco, alignItems: "center" }}>
      <img src={staticFile("logos/trado blanco.svg")} style={{ position: "absolute", top: 470, height: 200, transform: `scale(${rebote(f, 0)})` }} />
      <div style={{ position: "absolute", top: 740, left: 80, right: 80, textAlign: "center", fontSize: 64, fontWeight: 800, lineHeight: 1.15, opacity: suave(f, 5) }}>
        La plata queda retenida<br />hasta que recibes lo tuyo.
      </div>
      <div style={{ position: "absolute", top: 980, fontSize: 48, fontWeight: 800, color: C.azul, background: C.blanco, borderRadius: 999, padding: "16px 46px", transform: `scale(${rebote(f, 10)})` }}>trado.cl</div>
      <div style={{ position: "absolute", top: 1200, left: 80, right: 80, textAlign: "center", fontSize: 52, fontWeight: 800, opacity: suave(f, 18) }}>
        ¿Qué otra red flag conoces?<br />Coméntala 👇
      </div>
      <Sfx nombre="campanas" en={0} vol={0.6} />
    </AbsoluteFill>
  );
};

const Musica: React.FC = () => (
  <>
    <Audio src={staticFile("sfx/musica_base.wav")} volume={0.09} loop />
    <Sequence from={HOOK + P1 + P2 + P3} layout="none">
      <Audio src={staticFile("sfx/musica_ritmo.wav")} volume={0.16} loop />
    </Sequence>
  </>
);

export const Detective1: React.FC<{ musica?: boolean }> = ({ musica = true }) => {
  let t = 0;
  const at = (d: number) => { const a = t; t += d; return a; };
  return (
    <AbsoluteFill style={{ background: C.tinta }}>
      {musica && <Musica />}
      <Sequence from={at(HOOK)} durationInFrames={HOOK}><Hook /></Sequence>
      <Sequence from={at(P1)} durationInFrames={P1}>
        <Revision p={P_IPHONE} n={1} dur={P1}
          marcas={[
            { zona: "precio", en: s(0.9), texto: "Precio de ganga: menos de la mitad de lo que cuesta" },
            { zona: "vendedor", en: s(2.8), texto: "Perfil de este mes y sin valoraciones" },
            { zona: "descripcion", en: s(4.7), texto: "«Solo transferencia» y «varios interesados»" },
          ]}
          sello={{ en: s(6.6), texto: "🚩 ESTAFA", color: C.naranjo }} estafas={0} />
      </Sequence>
      <Sequence from={at(P2)} durationInFrames={P2}>
        <Revision p={P_ZAPAS} n={2} dur={P2}
          marcas={[
            { zona: "foto", en: s(0.9), texto: "La foto tiene la marca de agua de otra tienda" },
            { zona: "precio", en: s(2.7), texto: "A menos de un tercio de lo que cuestan" },
            { zona: "vendedor", en: s(4.4), texto: "La cuenta tiene 3 días" },
          ]}
          sello={{ en: s(6), texto: "🚩 ESTAFA", color: C.naranjo }} estafas={1} />
      </Sequence>
      <Sequence from={at(P3)} durationInFrames={P3}>
        <Revision p={P_PLAY} n={3} dur={P3}
          marcas={[
            { zona: "precio", en: s(0.9), texto: "Precio normal", icono: "✅" },
            { zona: "vendedor", en: s(2.4), texto: "Buenas valoraciones… pero no sabes quién está detrás", icono: "⚠️" },
            { zona: "descripcion", en: s(4.2), texto: "Igual le transfieres a alguien que no conoces", icono: "⚠️" },
          ]}
          sello={{ en: s(5.9), texto: "⚠️ PARECE REAL", color: "#F59E0B" }} estafas={2}
          remate={{ en: s(6.9), texto: "…pero las valoraciones no te devuelven la plata" }} />
      </Sequence>
      <Sequence from={at(TRUCO)} durationInFrames={TRUCO}><Truco /></Sequence>
      <Sequence from={at(CIERRE)} durationInFrames={CIERRE}><Cierre /></Sequence>
    </AbsoluteFill>
  );
};
