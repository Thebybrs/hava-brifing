// src/components/academy/KnowledgeDiagram.tsx — Pilot Akademi kartlarının şemaları (satır içi SVG, çevrimdışı da çalışır)

import type { ReactNode } from 'react';
import type { KnowledgeDiagramKey } from '@/data/cadet-knowledge';

const MONO = 'font-mono font-bold';

function Frame({
  label,
  height,
  children,
}: {
  label: string;
  height: number;
  children: ReactNode;
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 320 ${height}`}
      className="block w-full h-auto rounded border border-efb-line bg-efb-bg/60"
    >
      {children}
    </svg>
  );
}

/** Ucu `x2,y2` noktasında olan ok */
function Arrow({
  x1,
  y1,
  x2,
  y2,
  className,
  bothEnds = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  className: string;
  bothEnds?: boolean;
}) {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const head = 'M0 0L-7 -3.5L-7 3.5Z';
  return (
    <g className={className}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.75" />
      <path d={head} fill="currentColor" transform={`translate(${x2} ${y2}) rotate(${angle})`} />
      {bothEnds && (
        <path d={head} fill="currentColor" transform={`translate(${x1} ${y1}) rotate(${angle + 180})`} />
      )}
    </g>
  );
}

/** Yandan görünen küçük uçak; burnu sağa bakar, merkezi `x,y` */
function PlaneSide({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  return (
    <path
      d="M15 0C13 -3 9 -3.5 5 -3.5H-11L-15 -10H-18L-16 -2C-13 1.5 -8 2.5 -3 2.5H9C12 2.5 14 1.5 15 0ZM3 0L-5 6H-8L-4 0Z"
      className="fill-efb-white"
      transform={`translate(${x} ${y}) rotate(${rotate})`}
    />
  );
}

function AltimetryDiagram() {
  return (
    <Frame
      height={206}
      label="QNH deniz seviyesinden irtifayı, QFE pistten yüksekliği, QNE ise 1013 hPa düzleminden uçuş seviyesini ölçer."
    >
      <line x1="12" y1="40" x2="308" y2="40" strokeDasharray="3 4" className="stroke-efb-muted" />
      <PlaneSide x={160} y={32} />

      {/* Arazi ve pist */}
      <path d="M86 172L108 122H188L210 172Z" className="fill-efb-panel2 stroke-efb-line" />
      <line x1="112" y1="121" x2="184" y2="121" strokeWidth="3" className="stroke-efb-white" />
      <text x="148" y="140" textAnchor="middle" fontSize="11" className="fill-efb-text">
        Pist
      </text>

      {/* Referans düzlemleri */}
      <line x1="12" y1="172" x2="308" y2="172" strokeWidth="1.5" className="stroke-efb-blue" />
      <text x="12" y="187" fontSize="11" className="fill-efb-blue">
        Deniz seviyesi
      </text>
      <line x1="212" y1="150" x2="308" y2="150" strokeDasharray="5 3" className="stroke-efb-amber" />
      <text x="308" y="164" textAnchor="end" fontSize="11" className="fill-efb-amber">
        1013 hPa düzlemi
      </text>

      <Arrow x1={30} y1={42} x2={30} y2={170} bothEnds className="text-efb-blue" />
      <text x="40" y="92" fontSize="13" className={`${MONO} fill-efb-blue`}>
        QNH
      </text>
      <text x="40" y="107" fontSize="11" className="fill-efb-text">
        İrtifa
      </text>

      <Arrow x1={128} y1={42} x2={128} y2={118} bothEnds className="text-efb-green" />
      <text x="138" y="80" fontSize="13" className={`${MONO} fill-efb-green`}>
        QFE
      </text>
      <text x="138" y="95" fontSize="11" className="fill-efb-text">
        Yükseklik
      </text>

      <Arrow x1={232} y1={42} x2={232} y2={148} bothEnds className="text-efb-amber" />
      <text x="242" y="92" fontSize="13" className={`${MONO} fill-efb-amber`}>
        QNE
      </text>
      <text x="242" y="107" fontSize="11" className="fill-efb-text">
        Uçuş sev.
      </text>
      <text x="308" y="201" textAnchor="end" fontSize="10" className="fill-efb-muted">
        1013 düzlemi günün basıncına göre yer değiştirir
      </text>
    </Frame>
  );
}

function TakeoffSpeedsDiagram() {
  const marks = [
    { x: 118, name: 'V1', note: 'karar' },
    { x: 176, name: 'VR', note: 'burun kalkar' },
  ];
  return (
    <Frame
      height={172}
      label="Kalkışta sıra: V1 karar hızı, VR rotasyon, 35 ft yükseklikte V2. V1'den önceki arızada kalkış iptal edilir, sonrasında devam edilir."
    >
      {/* Pist ve kalkış yolu */}
      <rect x="12" y="98" width="232" height="6" rx="1" className="fill-efb-line" />
      <path
        d="M16 94H176C206 94 228 82 296 40"
        fill="none"
        strokeWidth="2"
        className="stroke-efb-cyan"
      />
      <PlaneSide x={48} y={88} />

      {marks.map((m) => (
        <g key={m.name}>
          <line x1={m.x} y1="72" x2={m.x} y2="104" strokeWidth="1.5" className="stroke-efb-white" />
          <text x={m.x} y="52" textAnchor="middle" fontSize="13" className={`${MONO} fill-efb-white`}>
            {m.name}
          </text>
          <text x={m.x} y="66" textAnchor="middle" fontSize="11" className="fill-efb-muted">
            {m.note}
          </text>
        </g>
      ))}

      {/* V2: 35 ft */}
      <circle cx="262" cy="61" r="3.5" className="fill-efb-white" />
      <text x="250" y="34" textAnchor="middle" fontSize="13" className={`${MONO} fill-efb-white`}>
        V2
      </text>
      <text x="250" y="48" textAnchor="middle" fontSize="11" className="fill-efb-muted">
        tırmanış
      </text>
      <Arrow x1={262} y1={67} x2={262} y2={101} bothEnds className="text-efb-muted" />
      <text x="270" y="90" fontSize="11" className="fill-efb-text">
        35 ft
      </text>

      {/* Arıza kararı */}
      <Arrow x1={114} y1={122} x2={14} y2={122} className="text-efb-amber" />
      <Arrow x1={122} y1={122} x2={306} y2={122} className="text-efb-green" />
      <text x="64" y="138" textAnchor="middle" fontSize="11" className={`${MONO} fill-efb-amber`}>
        Arıza: DUR
      </text>
      <text x="214" y="138" textAnchor="middle" fontSize="11" className={`${MONO} fill-efb-green`}>
        Arıza: DEVAM ET
      </text>
      <text x="160" y="162" textAnchor="middle" fontSize="10" className="fill-efb-muted">
        VREF kalkışta değil, inişte kullanılan referans hızdır
      </text>
    </Frame>
  );
}

function StabilizedApproachDiagram() {
  // Süzülüş hattı (24,30) → (276,150); kapılar bu doğru üzerinde
  return (
    <Frame
      height={184}
      label="Süzülüş hattında iki kapı: aletli havada 1000 ft, açık havada 500 ft. Kapıda stabil olmayan uçak pas geçer."
    >
      <rect x="258" y="152" width="52" height="5" rx="1" className="fill-efb-white" />
      <line x1="12" y1="157" x2="310" y2="157" className="stroke-efb-line" />
      <line x1="24" y1="30" x2="276" y2="150" strokeWidth="2" className="stroke-efb-cyan" />
      <PlaneSide x={45} y={38} rotate={25} />

      {/* 1000 ft kapısı */}
      <line x1="112" y1="72" x2="112" y2="157" strokeDasharray="4 3" className="stroke-efb-amber" />
      <circle cx="112" cy="72" r="4" className="fill-efb-amber" />
      <text x="106" y="112" textAnchor="end" fontSize="13" className={`${MONO} fill-efb-amber`}>
        1000 ft
      </text>
      <text x="106" y="126" textAnchor="end" fontSize="11" className="fill-efb-text">
        Aletli hava (IMC)
      </text>

      {/* 500 ft kapısı */}
      <line x1="194" y1="111" x2="194" y2="157" strokeDasharray="4 3" className="stroke-efb-green" />
      <circle cx="194" cy="111" r="4" className="fill-efb-green" />
      <text x="188" y="136" textAnchor="end" fontSize="13" className={`${MONO} fill-efb-green`}>
        500 ft
      </text>
      <text x="188" y="150" textAnchor="end" fontSize="11" className="fill-efb-text">
        Açık (VMC)
      </text>

      {/* Pas geçme */}
      <path
        d="M194 111C222 122 246 104 280 62"
        fill="none"
        strokeWidth="2"
        strokeDasharray="6 3"
        className="stroke-efb-red"
      />
      <path
        d="M0 0L-8 -4L-8 4Z"
        transform="translate(284 57) rotate(-51)"
        className="fill-efb-red"
      />
      <text x="308" y="32" textAnchor="end" fontSize="11" className="fill-efb-text">
        Kapıda stabil değilse
      </text>
      <text x="308" y="47" textAnchor="end" fontSize="13" className={`${MONO} fill-efb-red`}>
        PAS GEÇ
      </text>
      <text x="12" y="175" fontSize="10" className="fill-efb-muted">
        Yükseklikler meydan üzerindendir (AAL), çizim ölçekli değildir
      </text>
    </Frame>
  );
}

function SweptWingDiagram() {
  // 30° ok açısı: V = V·cos30 (hücum kenarına dik) + V·sin30 (kanat boyunca)
  return (
    <Frame
      height={206}
      label="Ok açılı kanada gelen hava akışı ikiye ayrılır: hücum kenarına dik bileşen ve kanat boyunca bileşen. Şok dalgasını yalnızca daha küçük olan dik bileşen belirler."
    >
      {/* Gövde ve üstten kanat */}
      <path d="M12 206V34C12 14 22 4 32 4S52 14 52 34V206Z" className="fill-efb-panel2 stroke-efb-line" />
      <path d="M52 52L286 187V203L52 158Z" className="fill-efb-panel2 stroke-efb-muted" />
      <line x1="52" y1="52" x2="286" y2="187" strokeWidth="2" className="stroke-efb-white" />
      <text x="308" y="142" textAnchor="end" fontSize="11" className="fill-efb-muted">
        Hücum kenarı
      </text>

      {/* Gelen akış */}
      {[84, 126, 168].map((x) => (
        <Arrow key={x} x1={x} y1={12} x2={x} y2={38} className="text-efb-muted" />
      ))}
      <text x="180" y="24" fontSize="11" className="fill-efb-text">
        Gelen hava akışı
      </text>

      {/* Vektörler: P(140, 102.8), |V| = 72 */}
      <path
        d="M108.8 156.8L140 174.8L171.2 120.8"
        fill="none"
        strokeDasharray="3 3"
        className="stroke-efb-muted"
      />
      <Arrow x1={140} y1={102.8} x2={140} y2={174.8} className="text-efb-white" />
      <Arrow x1={140} y1={102.8} x2={108.8} y2={156.8} className="text-efb-cyan" />
      <Arrow x1={140} y1={102.8} x2={171.2} y2={120.8} className="text-efb-amber" />
      <text x="124" y="153" fontSize="13" className={`${MONO} fill-efb-white`}>
        V
      </text>

      {/* Açıklama */}
      <g fontSize="11">
        <rect x="180" y="44" width="9" height="9" rx="1" className="fill-efb-cyan" />
        <text x="194" y="52" className="fill-efb-text">
          Dik bileşen: V&apos;den
        </text>
        <text x="194" y="65" className="fill-efb-text">
          küçük, şoku belirler
        </text>
        <rect x="180" y="75" width="9" height="9" rx="1" className="fill-efb-amber" />
        <text x="194" y="83" className="fill-efb-text">
          Kanat boyunca
        </text>
      </g>
    </Frame>
  );
}

/** Üstten görünen küçük uçak; burnu yukarı bakar, merkezi `x,y` */
function PlaneTop({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  return (
    <path
      d="M0 -22C2 -20 3 -16 3 -12V-5L23 8V12L3 6V15L9 20V23L0 21L-9 23V20L-3 15V6L-23 12V8L-3 -5V-12C-3 -16 -2 -20 0 -22Z"
      className="fill-efb-white"
      transform={`translate(${x} ${y}) rotate(${rotate})`}
    />
  );
}

function MicroburstDiagram() {
  const zones = [
    { x: 56, no: '1', name: 'Karşı rüzgâr', note: 'hız artar', tone: 'fill-efb-green' },
    { x: 160, no: '2', name: 'Aşağı akım', note: 'uçak çöker', tone: 'fill-efb-amber' },
    { x: 264, no: '3', name: 'Arka rüzgâr', note: 'hız düşer', tone: 'fill-efb-red' },
  ];
  return (
    <Frame
      height={222}
      label="Microburst içinden geçen uçak sırasıyla karşı rüzgâr, aşağı akım ve arka rüzgârla karşılaşır; hız önce artar, sonra hızla düşer."
    >
      {/* Fırtına bulutu */}
      <path
        d="M104 44C90 44 86 28 100 24C100 10 122 4 132 12C142 0 170 0 178 12C194 4 214 12 212 26C228 28 226 44 212 44Z"
        className="fill-efb-panel2 stroke-efb-muted"
      />
      <text x="158" y="33" textAnchor="middle" fontSize="11" className="fill-efb-text">
        Fırtına bulutu
      </text>

      {/* Aşağı akım ve yere çarpınca yanlara yayılan hava */}
      {[136, 160, 184].map((x) => (
        <Arrow key={x} x1={x} y1={50} x2={x} y2={78} className="text-efb-blue" />
      ))}
      <Arrow x1={160} y1={118} x2={160} y2={142} className="text-efb-blue" />
      <Arrow x1={138} y1={126} x2={92} y2={146} className="text-efb-blue" />
      <Arrow x1={182} y1={126} x2={228} y2={146} className="text-efb-blue" />
      <Arrow x1={78} y1={150} x2={20} y2={150} className="text-efb-blue" />
      <Arrow x1={242} y1={150} x2={300} y2={150} className="text-efb-blue" />
      <line x1="12" y1="164" x2="308" y2="164" className="stroke-efb-muted" />

      {/* Uçağın yolu */}
      <path
        d="M14 98C54 92 92 80 126 88C182 100 220 116 292 134"
        fill="none"
        strokeWidth="2"
        strokeDasharray="6 3"
        className="stroke-efb-cyan"
      />
      <PlaneSide x={50} y={90} rotate={-6} />

      {zones.map((z) => (
        <g key={z.no}>
          <text x={z.x} y="184" textAnchor="middle" fontSize="11" className="fill-efb-text">
            {z.no}. {z.name}
          </text>
          <text x={z.x} y="200" textAnchor="middle" fontSize="11" className={`${MONO} ${z.tone}`}>
            {z.note}
          </text>
        </g>
      ))}
      <text x="160" y="216" textAnchor="middle" fontSize="10" className="fill-efb-muted">
        Çizim ölçekli değildir
      </text>
    </Frame>
  );
}

function CrosswindDiagram() {
  return (
    <Frame
      height={250}
      label="Yan rüzgârda uçak pist eksenini burnu rüzgâra dönük izler; teker koymadan hemen önce burun pist eksenine alınır."
    >
      {/* Pist (üstten) ve uzatılmış ekseni */}
      <rect x="132" y="8" width="56" height="112" className="fill-efb-panel2 stroke-efb-line" />
      {[140, 149, 158, 167, 176].map((x) => (
        <rect key={x} x={x} y="104" width="4" height="12" className="fill-efb-muted" />
      ))}
      <line x1="160" y1="14" x2="160" y2="98" strokeDasharray="8 6" className="stroke-efb-muted" />
      <line x1="160" y1="120" x2="160" y2="240" strokeDasharray="3 4" className="stroke-efb-cyan" />

      <PlaneTop x={160} y={66} />
      <PlaneTop x={160} y={196} rotate={-18} />
      {/* Burnun baktığı yön */}
      <line x1="152" y1="172" x2="142" y2="141" strokeDasharray="3 3" className="stroke-efb-amber" />

      {/* Rüzgâr */}
      {[44, 128, 212].map((y) => (
        <Arrow key={y} x1={16} y1={y} x2={72} y2={y} className="text-efb-blue" />
      ))}
      <text x="16" y="32" fontSize="13" className={`${MONO} fill-efb-blue`}>
        Rüzgâr
      </text>

      <text x="200" y="56" fontSize="13" className={`${MONO} fill-efb-green`}>
        2. De-crab
      </text>
      <text x="200" y="72" fontSize="11" className="fill-efb-text">
        Teker koymadan
      </text>
      <text x="200" y="86" fontSize="11" className="fill-efb-text">
        önce burun eksende
      </text>

      <text x="200" y="186" fontSize="13" className={`${MONO} fill-efb-amber`}>
        1. Crab
      </text>
      <text x="200" y="202" fontSize="11" className="fill-efb-text">
        Burun rüzgâra dönük,
      </text>
      <text x="200" y="216" fontSize="11" className="fill-efb-text">
        yol pist ekseninde
      </text>
      <text x="308" y="242" textAnchor="end" fontSize="10" className="fill-efb-muted">
        Açı abartılı çizildi
      </text>
    </Frame>
  );
}

function WakeTurbulenceDiagram() {
  return (
    <Frame
      height={206}
      label="Öndeki büyük uçağın girdapları kendi süzülüş yolunun altına çöker. Arkadaki uçak bu yolun üstünde kalır ve daha ileriye teker koyar."
    >
      {/* Pist */}
      <line x1="12" y1="160" x2="308" y2="160" className="stroke-efb-line" />
      <rect x="128" y="158" width="180" height="5" rx="1" className="fill-efb-white" />

      {/* Öndeki uçağın yolu ve altına çöken girdaplar */}
      <line x1="12" y1="76" x2="172" y2="156" strokeWidth="1.75" className="stroke-efb-muted" />
      {[
        [38, 104],
        [72, 121],
        [106, 138],
      ].map(([x, y]) => (
        <path
          key={x}
          d="M9 0A9 9 0 1 1 0 -9A6.5 6.5 0 1 1 -6.5 0A4 4 0 1 0 0 -3"
          fill="none"
          strokeWidth="1.75"
          transform={`translate(${x} ${y})`}
          className="stroke-efb-amber"
        />
      ))}
      <text x="12" y="142" fontSize="11" className={`${MONO} fill-efb-amber`}>
        Girdap
      </text>
      <text x="12" y="155" fontSize="11" className="fill-efb-text">
        aşağı çöker
      </text>

      {/* Arkadaki uçağın yolu */}
      <line x1="12" y1="26" x2="272" y2="156" strokeWidth="2" className="stroke-efb-green" />
      <PlaneSide x={76} y={54} rotate={27} />
      <text x="112" y="42" fontSize="13" className={`${MONO} fill-efb-green`}>
        Sen: yolun üstünde kal
      </text>
      <text x="152" y="58" fontSize="11" className="fill-efb-text">
        ve daha ileriye in
      </text>

      <circle cx="172" cy="158" r="4" className="fill-efb-amber" />
      <text x="168" y="180" textAnchor="middle" fontSize="11" className="fill-efb-text">
        Büyük uçak
      </text>
      <circle cx="274" cy="158" r="4" className="fill-efb-green" />
      <text x="274" y="180" textAnchor="middle" fontSize="11" className="fill-efb-text">
        Sen
      </text>
      <text x="221" y="198" textAnchor="middle" fontSize="10" className="fill-efb-muted">
        Teker koyma noktaları (ölçekli değildir)
      </text>
    </Frame>
  );
}

const DIAGRAMS: Record<KnowledgeDiagramKey, () => JSX.Element> = {
  altimetry: AltimetryDiagram,
  takeoff_speeds: TakeoffSpeedsDiagram,
  stabilized_approach: StabilizedApproachDiagram,
  swept_wing: SweptWingDiagram,
  microburst: MicroburstDiagram,
  crosswind: CrosswindDiagram,
  wake_turbulence: WakeTurbulenceDiagram,
};

export function KnowledgeDiagram({ name }: { name: KnowledgeDiagramKey }) {
  const Diagram = DIAGRAMS[name];
  return <Diagram />;
}
