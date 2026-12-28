/* eslint-disable react-refresh/only-export-components -- Las piezas de abajo solo se usan dentro de los dibujos. */
import type { ReactElement } from 'react'
import type { ProductoId } from './datos'

/*
 * Un dibujo por producto, en un lienzo de 400 × 400 y sin fondo: el color de la categoría
 * lo pone `ImagenProducto`. Reglas del trazo en DESIGN.md, apartado «Imágenes».
 * `var(--tono)` es el color del fondo; sirve para hacer agujeros.
 */
const goma = '#16332f'
const gomaClara = '#2c5a53'
const gomaOscura = '#0b1f1c'
const tiza = '#fbfcfb'
const acero = '#d3dddb'
const aceroOscuro = '#93a5a2'
const amarillo = '#f6c21c'
const amarilloOscuro = '#cf9a08'
const rojo = '#cf2e2b'
const rojoOscuro = '#9c1d1d'
const azul = '#1c52b0'
const rosa = '#f2a7b8'

const Suelo = ({ y = 336 }: { y?: number }) => (
  <g stroke={tiza} strokeLinecap="round" fill="none">
    <path d={`M44 ${y + 3}c70-7 130 4 190-1s80-5 122 1`} strokeWidth="8" strokeDasharray="92 11 54 12 130 12" />
    <path d={`M70 ${y + 14}c50-3 90 2 130 0`} strokeWidth="3" strokeDasharray="30 9 14 8" />
  </g>
)

const Letra = ({ x, y, talla, color = tiza, children }: { x: number; y: number; talla: number; color?: string; children: string }) => (
  <text x={x} y={y} fontSize={talla} fill={color} textAnchor="middle" fontWeight="900" style={{ fontFamily: 'var(--titular)', fontStretch: '125%' }}>
    {children}
  </text>
)

const Centro = ({ cx, cy, r = 26 }: { cx: number; cy: number; r?: number }) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill={acero} />
    <circle cx={cx} cy={cy} r={r * 0.78} fill={aceroOscuro} />
    <circle cx={cx} cy={cy} r={r * 0.6} fill="var(--tono)" />
  </>
)

const Moleteado = ({ x, ancho, y, alto }: { x: number; ancho: number; y: number; alto: number }) => (
  <g stroke={aceroOscuro} strokeWidth="2">
    {Array.from({ length: Math.floor(ancho / 7) }, (_, i) => (
      <path key={i} d={`M${x + i * 7} ${y + alto}l5-${alto}`} />
    ))}
  </g>
)

/** Barra recta centrada en (200, 200), para girarla con `transform`. */
const BarraRecta = ({ largo, grueso, manga }: { largo: number; grueso: number; manga: number }) => {
  const x = 200 - largo / 2
  return (
    <>
      <rect x={x} y={200 - grueso / 2} width={largo} height={grueso} fill={tiza} />
      <rect x={x} y={200} width={largo} height={grueso / 2} fill={acero} />
      <Moleteado x={x + manga + 26} ancho={largo - 2 * manga - 52} y={200 - grueso / 2} alto={grueso} />
      {[x, x + largo - manga].map((mx) => (
        <g key={mx}>
          <rect x={mx} y={200 - grueso} width={manga} height={grueso * 2} rx="4" fill={acero} />
          <rect x={mx} y={200 + grueso * 0.3} width={manga} height={grueso * 0.7} rx="3" fill={aceroOscuro} />
        </g>
      ))}
      <rect x={x + manga - 4} y={200 - grueso * 1.6} width="13" height={grueso * 3.2} rx="4" fill={amarillo} />
      <rect x={x + largo - manga - 9} y={200 - grueso * 1.6} width="13" height={grueso * 3.2} rx="4" fill={amarillo} />
    </>
  )
}

const cuerpoPesa = 'M132 334C98 300 92 268 104 236c14-37 52-58 96-58s82 21 96 58c12 32 6 64-28 98z'
const brilloPesa = 'M268 334c34-34 40-66 28-98-8-22-25-38-47-48 22 48 14 108-27 146z'

const Asa = ({ color, ancho = 30, d = 'M142 214C112 122 122 82 200 82s88 40 58 132' }: { color: string; ancho?: number; d?: string }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={ancho} strokeLinejoin="round" />
)

const MancuernaVinilo = () => (
  <>
    <rect x="-52" y="-12" width="104" height="24" fill={amarilloOscuro} />
    <rect x="-52" y="-12" width="104" height="13" fill={amarillo} />
    {[-104, 44].map((x) => (
      <g key={x}>
        <rect x={x} y="-42" width="60" height="84" rx="22" fill={amarillo} />
        <path d={`M${x} 14h60v6a22 22 0 0 1-22 22h-16a22 22 0 0 1-22-22z`} fill={amarilloOscuro} />
        <path d={`M${x + 18}-28h22`} stroke={tiza} strokeWidth="6" strokeLinecap="round" />
      </g>
    ))}
  </>
)

const Cierre = () => (
  <>
    <circle r="58" fill="none" stroke={goma} strokeWidth="30" />
    <path d="M-50 30A58 58 0 0 0 50 30" fill="none" stroke={gomaOscura} strokeWidth="30" />
    <circle r="43" fill="none" stroke={amarillo} strokeWidth="6" />
    <path d="M40-52L96-104" stroke={rojoOscuro} strokeWidth="30" strokeLinecap="round" />
    <path d="M38-56L92-106" stroke={rojo} strokeWidth="20" strokeLinecap="round" />
    <circle cx="42" cy="-52" r="9" fill={acero} />
  </>
)

export const dibujos: Record<ProductoId, ReactElement> = {
  'disco-olimpico-goma': (
    <>
      <Suelo />
      <circle cx="246" cy="204" r="132" fill={amarilloOscuro} />
      <circle cx="238" cy="204" r="132" fill={amarillo} />
      <circle cx="178" cy="204" r="132" fill={gomaOscura} />
      <circle cx="170" cy="204" r="132" fill={goma} />
      <circle cx="170" cy="204" r="104" fill="none" stroke={gomaClara} strokeWidth="6" />
      <circle cx="170" cy="204" r="50" fill={gomaClara} />
      <Letra x={170} y={143} talla={25}>TARUGO</Letra>
      <Letra x={170} y={286} talla={25}>GOMA</Letra>
      <Centro cx={170} cy={204} r={34} />
    </>
  ),
  'disco-hierro-fundido': (
    <>
      <Suelo />
      <circle cx="207" cy="204" r="132" fill={gomaOscura} />
      <circle cx="198" cy="204" r="132" fill={gomaClara} />
      <circle cx="198" cy="204" r="112" fill={goma} />
      <circle cx="198" cy="204" r="76" fill="none" stroke="var(--tono)" strokeWidth="32" strokeLinecap="round" strokeDasharray="88 71.2" transform="rotate(-122 198 204)" />
      <circle cx="198" cy="204" r="42" fill={gomaClara} />
      <Centro cx={198} cy={204} r={30} />
    </>
  ),
  'disco-tecnico': (
    <>
      <Suelo />
      <circle cx="207" cy="204" r="132" fill={aceroOscuro} />
      <circle cx="198" cy="204" r="132" fill={tiza} />
      <circle cx="198" cy="204" r="114" fill={acero} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((g) => (
        <path key={g} d="M181 146l-15-46a108 108 0 0 1 64 0l-15 46a60 60 0 0 0-34 0z" fill="var(--tono)" transform={`rotate(${g} 198 204)`} />
      ))}
      <circle cx="198" cy="204" r="44" fill={azul} />
      <Centro cx={198} cy={204} r={30} />
    </>
  ),
  'juego-discos-fraccionados': (
    <>
      <Suelo />
      {(
        [
          [122, 88, goma, gomaClara],
          [214, 70, azul, '#4b7fd8'],
          [286, 54, amarillo, amarilloOscuro],
          [342, 40, tiza, aceroOscuro],
        ] as const
      ).map(([cx, r, color, borde]) => (
        <g key={cx}>
          <circle cx={cx + 6} cy={334 - r} r={r} fill={gomaOscura} />
          <circle cx={cx} cy={334 - r} r={r} fill={color} />
          <circle cx={cx} cy={334 - r} r={r * 0.8} fill="none" stroke={borde} strokeWidth="4" />
          <Centro cx={cx} cy={334 - r} r={18} />
        </g>
      ))}
    </>
  ),
  'barra-olimpica-20': (
    <>
      <Letra x={200} y={262} talla={178} color="#3f72cb">20</Letra>
      <g transform="rotate(-38 200 200)">
        <BarraRecta largo={430} grueso={18} manga={104} />
      </g>
    </>
  ),
  'barra-olimpica-15': (
    <>
      <Letra x={200} y={262} talla={178} color="#3f72cb">15</Letra>
      <g transform="rotate(38 200 200)">
        <BarraRecta largo={360} grueso={13} manga={78} />
      </g>
    </>
  ),
  'barra-hexagonal': (
    <>
      <rect x="8" y="188" width="384" height="26" rx="4" fill={acero} />
      <rect x="8" y="203" width="384" height="11" rx="3" fill={aceroOscuro} />
      <path d="M92 201l56-98h104l56 98-56 98H148z" fill="var(--tono)" stroke={gomaOscura} strokeWidth="26" strokeLinejoin="round" transform="translate(0 6)" />
      <path d="M92 201l56-98h104l56 98-56 98H148z" fill="var(--tono)" stroke={amarillo} strokeWidth="24" strokeLinejoin="round" />
      {[146, 254].map((x) => (
        <g key={x}>
          <path d={`M${x} 112v178`} stroke={amarilloOscuro} strokeWidth="16" />
          <path d={`M${x} 150v102`} stroke={tiza} strokeWidth="24" strokeLinecap="round" />
          <path d={`M${x} 156v90`} stroke={aceroOscuro} strokeWidth="24" strokeDasharray="2 7" />
        </g>
      ))}
      <rect x="66" y="176" width="14" height="50" rx="4" fill={tiza} />
      <rect x="320" y="176" width="14" height="50" rx="4" fill={tiza} />
    </>
  ),
  'barra-z': (
    <g transform="rotate(-14 200 200)">
      <path d="M96 208h36l28-34 40 52 40-52 28 34h36" transform="translate(0 7)" fill="none" stroke={gomaOscura} strokeWidth="22" strokeLinejoin="round" />
      <path d="M96 208h36l28-34 40 52 40-52 28 34h36" fill="none" stroke={tiza} strokeWidth="20" strokeLinejoin="round" />
      <path d="M160 174l40 52 40-52" fill="none" stroke={aceroOscuro} strokeWidth="20" strokeDasharray="2 6" />
      {[8, 304].map((x) => (
        <g key={x}>
          <rect x={x} y="190" width="88" height="36" rx="5" fill={acero} />
          <rect x={x} y="211" width="88" height="15" rx="4" fill={aceroOscuro} />
        </g>
      ))}
      <rect x="88" y="178" width="15" height="60" rx="4" fill={amarillo} />
      <rect x="297" y="178" width="15" height="60" rx="4" fill={amarillo} />
    </g>
  ),
  'mancuerna-hexagonal': (
    <>
      <Suelo y={294} />
      <path d="M130 206q70-24 140 0v40q-70 24-140 0z" fill={aceroOscuro} />
      <path d="M130 206q70-24 140 0v22H130z" fill={tiza} />
      <Moleteado x={148} ancho={104} y={200} alto={52} />
      {[36, 250].map((x) => (
        <g key={x}>
          <path d={`M${x} 176l18-16h78l18 16v100l-18 16h-78l-18-16z`} fill={goma} />
          <path d={`M${x} 192l18-32h78l18 32z`} fill={gomaClara} />
          <path d={`M${x} 260l18 32h78l18-32z`} fill={gomaOscura} />
          <path d={`M${x + 34} 226h46`} stroke={amarillo} strokeWidth="14" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  'mancuerna-ajustable': (
    <>
      <Suelo y={316} />
      <rect x="140" y="176" width="120" height="34" rx="12" fill={aceroOscuro} />
      <rect x="140" y="176" width="120" height="19" rx="9" fill={tiza} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} fill={i % 2 ? gomaClara : goma}>
          <rect x={126 - i * 22} y={114 + i * 9} width="18" height={158 - i * 18} rx="6" />
          <rect x={256 + i * 22} y={114 + i * 9} width="18" height={158 - i * 18} rx="6" />
        </g>
      ))}
      <path d="M22 236h356l-14 78H36z" fill={gomaOscura} />
      <path d="M22 236h356l-3 18H25z" fill={rojo} />
      {[86, 314].map((x) => (
        <g key={x}>
          <circle cx={x} cy="284" r="21" fill={amarillo} />
          <path d={`M${x} 284v-17`} stroke={goma} strokeWidth="7" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  'par-mancuernas-vinilo': (
    <>
      <Suelo y={330} />
      <g transform="translate(212 142) rotate(-24)">
        <MancuernaVinilo />
      </g>
      <g transform="translate(192 268) rotate(9)">
        <MancuernaVinilo />
      </g>
    </>
  ),
  'mancuerna-carga': (
    <g transform="rotate(-30 200 200)">
      <rect x="132" y="184" width="136" height="32" fill={tiza} />
      <rect x="132" y="201" width="136" height="15" fill={acero} />
      <Moleteado x={140} ancho={120} y={184} alto={32} />
      {[14, 272].map((x) => (
        <g key={x}>
          <rect x={x} y="170" width="114" height="60" rx="6" fill={acero} />
          <rect x={x} y="204" width="114" height="26" rx="5" fill={aceroOscuro} />
        </g>
      ))}
      <rect x="118" y="146" width="20" height="108" rx="6" fill={goma} />
      <rect x="262" y="146" width="20" height="108" rx="6" fill={goma} />
      <rect x="58" y="162" width="16" height="76" rx="5" fill={amarillo} />
      <rect x="326" y="162" width="16" height="76" rx="5" fill={amarillo} />
    </g>
  ),
  'pesa-rusa-hierro': (
    <>
      <Suelo />
      <Asa color="#6f8783" />
      <path d={cuerpoPesa} fill="#8ba19d" />
      <path d={brilloPesa} fill="#6f8783" />
      <path d="M122 262c0-26 12-42 30-52" fill="none" stroke={acero} strokeWidth="9" strokeLinecap="round" />
      <path d="M160 74c22-8 58-8 80 0" fill="none" stroke={tiza} strokeWidth="12" strokeLinecap="round" strokeDasharray="22 13 34 16" />
    </>
  ),
  'pesa-rusa-competicion': (
    <>
      <Suelo />
      <Asa color={acero} ancho={26} d="M136 200V92q0-14 14-14h100q14 0 14 14v108" />
      <circle cx="200" cy="244" r="102" fill={amarillo} />
      <path d="M200 142a102 102 0 0 1 0 204c50-54 50-150 0-204z" fill={amarilloOscuro} />
      <rect x="128" y="322" width="144" height="20" rx="4" fill={goma} stroke={gomaClara} strokeWidth="4" />
      <circle cx="196" cy="244" r="46" fill={goma} />
      <circle cx="196" cy="244" r="30" fill="none" stroke={amarillo} strokeWidth="7" />
    </>
  ),
  'pesa-rusa-ajustable': (
    <>
      <Suelo />
      <Asa color={tiza} ancho={32} d="M132 176V96q0-22 22-22h92q22 0 22 22v80" />
      <rect x="104" y="168" width="192" height="28" rx="8" fill={tiza} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={[100, 86, 86, 106][i]} y={200 + i * 32} width={[200, 228, 228, 188][i]} height="28" rx="8" fill={i % 2 ? '#4b7fd8' : azul} />
      ))}
      <rect x="292" y="204" width="26" height="140" rx="8" fill={rojo} />
      <path d="M305 224v36" stroke={tiza} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  'pesa-rusa-base-goma': (
    <>
      <Suelo />
      <Asa color={aceroOscuro} ancho={28} />
      <path d={cuerpoPesa} fill={acero} />
      <path d={brilloPesa} fill={aceroOscuro} />
      <path d="M94 268h212c0 26-12 46-32 68H126c-20-22-32-42-32-68z" fill={rojo} />
      <path d="M306 268c0 26-12 46-32 68h-50c22-18 34-40 38-68z" fill={rojoOscuro} />
      <path d="M108 290h184M118 312h164" stroke={rojoOscuro} strokeWidth="5" />
    </>
  ),
  'banco-plano': (
    <>
      <Suelo y={318} />
      <path d="M92 214v88M308 214v88M92 262h216" stroke={rojo} strokeWidth="18" />
      <path d="M62 308h60M278 308h60" stroke={gomaOscura} strokeWidth="18" strokeLinecap="round" />
      <rect x="34" y="166" width="332" height="50" rx="14" fill={goma} />
      <path d="M34 196h332v6a14 14 0 0 1-14 14H48a14 14 0 0 1-14-14z" fill={gomaOscura} />
      <path d="M58 180h284" stroke={gomaClara} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  'banco-regulable': (
    <>
      <Suelo y={330} />
      <path d="M78 310h244M126 306l84-74M292 306l-60-64M216 234l-72-66" fill="none" stroke={rojo} strokeWidth="17" strokeLinejoin="round" />
      <path d="M296 310v-14" stroke={gomaOscura} strokeWidth="40" strokeLinecap="round" />
      <circle cx="80" cy="308" r="20" fill={gomaOscura} />
      <circle cx="80" cy="308" r="7" fill={acero} />
      <g transform="rotate(52 218 226)">
        <rect x="14" y="200" width="204" height="44" rx="13" fill={goma} />
        <path d="M34 212h160" stroke={gomaClara} strokeWidth="5" strokeLinecap="round" />
      </g>
      <g transform="rotate(-10 240 236)">
        <rect x="222" y="214" width="124" height="42" rx="13" fill={goma} />
        <path d="M240 226h86" stroke={gomaClara} strokeWidth="5" strokeLinecap="round" />
      </g>
    </>
  ),
  'banco-declinado': (
    <>
      <Suelo y={330} />
      <path d="M296 150v164M92 262v52M100 292h196" stroke={rojo} strokeWidth="17" />
      <path d="M62 318h62M262 318h70" stroke={gomaOscura} strokeWidth="17" strokeLinecap="round" />
      <path d="M296 158l34-62M296 150l58 44" stroke={rojo} strokeWidth="13" />
      <g transform="rotate(-24 180 216)">
        <rect x="26" y="196" width="272" height="44" rx="13" fill={goma} />
        <path d="M46 208h226" stroke={gomaClara} strokeWidth="5" strokeLinecap="round" />
      </g>
      {[
        [332, 92],
        [354, 194],
      ].map(([cx, cy]) => (
        <g key={cy}>
          <circle cx={cx} cy={cy} r="25" fill={amarillo} />
          <circle cx={cx} cy={cy} r="9" fill={amarilloOscuro} />
        </g>
      ))}
    </>
  ),
  'banco-plegable': (
    <>
      <Suelo y={322} />
      <path d="M110 206l176 100M290 206L114 306" stroke={azul} strokeWidth="17" />
      <circle cx="200" cy="257" r="14" fill={acero} stroke={gomaOscura} strokeWidth="6" />
      <path d="M92 312h46M262 312h46" stroke={gomaOscura} strokeWidth="17" strokeLinecap="round" />
      <rect x="48" y="160" width="148" height="48" rx="13" fill={goma} />
      <rect x="204" y="160" width="148" height="48" rx="13" fill={goma} />
      <path d="M68 173h108M224 173h108" stroke={gomaClara} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  'bloque-magnesia': (
    <>
      <Suelo y={334} />
      {[
        [92, 96],
        [200, 70],
      ].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} ${y + 24}l24-24h84l-18 24z`} fill={tiza} />
          <path d={`M${x} ${y + 24}h90v120H${x}z`} fill="#eef3f2" />
          <path d={`M${x + 90} ${y + 24}l18-24v120l-18 24z`} fill={acero} />
          <path d={`M${x + 22} ${y + 48}h46`} stroke={acero} strokeWidth="7" strokeLinecap="round" />
        </g>
      ))}
      <path d="M60 178h252v152H60z" fill={rojo} />
      <path d="M312 178l30-26v150l-30 28z" fill={rojoOscuro} />
      <path d="M60 178h252v22H60z" fill={rojoOscuro} opacity=".45" />
      <Letra x={186} y={272} talla={33}>MAGNESIA</Letra>
      <g fill={tiza}>
        <circle cx="54" cy="142" r="6" />
        <circle cx="72" cy="112" r="3.5" />
        <circle cx="336" cy="112" r="5" />
        <circle cx="352" cy="136" r="3" />
        <circle cx="366" cy="322" r="6" />
        <circle cx="38" cy="316" r="4" />
      </g>
    </>
  ),
  'cinturon-levantamiento': (
    <>
      <Suelo y={320} />
      <path d="M44 150c0-84 312-84 312 0v84c0-84-312-84-312 0z" fill={gomaOscura} />
      <path d="M44 150c0 84 312 84 312 0v84c0 92-312 92-312 0z" fill={goma} />
      <path d="M52 178c22 58 274 58 296 0M52 222c22 60 274 60 296 0" fill="none" stroke={amarillo} strokeWidth="4" strokeDasharray="11 8" />
      <path d="M126 204l120 6v92l-120-8z" fill={gomaClara} />
      <rect x="150" y="196" width="66" height="112" rx="10" fill="none" stroke={acero} strokeWidth="14" />
      <path d="M150 252h84" stroke={tiza} strokeWidth="11" strokeLinecap="round" />
      <g fill={rosa}>
        <circle cx="262" cy="254" r="6" />
        <circle cx="288" cy="248" r="6" />
        <circle cx="312" cy="238" r="6" />
      </g>
    </>
  ),
  'comba-cable': (
    <>
      <Suelo y={346} />
      <path d="M96 196C60 330 130 336 176 268s14-160 62-162 66 90 24 150-10 90 42 58 34-92 4-118" fill="none" stroke={goma} strokeWidth="9" strokeLinecap="round" />
      {[
        [96, 198, 10],
        [308, 196, -16],
      ].map(([x, y, giro]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${giro})`}>
          <rect x="-8" y="-24" width="16" height="30" rx="4" fill={aceroOscuro} />
          <rect x="-17" y="-140" width="34" height="122" rx="14" fill={rojo} />
          <path d="M2-140a15 15 0 0 1 15 14v94a14 14 0 0 1-15 14z" fill={rojoOscuro} />
          <path d="M-17-112h34M-17-94h34M-17-76h34" stroke={rosa} strokeWidth="5" />
        </g>
      ))}
    </>
  ),
  'cierres-barra': (
    <>
      <Suelo y={334} />
      <g transform="translate(232 152) scale(.92)">
        <Cierre />
      </g>
      <g transform="translate(132 256)">
        <Cierre />
      </g>
    </>
  ),
}
