// src/components/academy/KnowledgeDiagram.tsx — Pilot Akademi kartlarının şemaları (SVG, çevrimdışı da çalışır)

import type { ReactNode } from 'react';
import wakeImg from '@/assets/academy/kuyruk-turbulansi.webp';
import microburstImg from '@/assets/academy/microburst.webp';
import crosswindImg from '@/assets/academy/yan-ruzgar.webp';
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

/** Gemini ile üretilen yazısız çizim; Türkçe yazılar ve oklar üstüne kodla eklenir */
function Illustration({ src, label, children }: { src: string; label: string; children: ReactNode }) {
  return (
    <Frame height={180} label={`${label} Temsili çizim.`}>
      <image href={src} width="320" height="180" />
      {children}
      <text x="312" y="11" textAnchor="end" fontSize="8" className="fill-efb-muted">
        Temsili çizim
      </text>
    </Frame>
  );
}

function MicroburstDiagram() {
  const zones = [
    { x: 54, name: '1. Karşı rüzgâr', note: 'hız artar', tone: 'fill-efb-green' },
    { x: 160, name: '2. Aşağı akım', note: 'uçak çöker', tone: 'fill-efb-amber' },
    { x: 266, name: '3. Arka rüzgâr', note: 'hız düşer', tone: 'fill-efb-red' },
  ];
  return (
    <Illustration
      src={microburstImg}
      label="Microburst içinden geçen uçak sırasıyla karşı rüzgâr, aşağı akım ve arka rüzgârla karşılaşır; hız önce artar, sonra hızla düşer."
    >
      <path
        d="M106 87C136 82 160 84 190 94C224 105 256 111 300 114"
        fill="none"
        strokeWidth="1.75"
        strokeDasharray="5 3"
        className="stroke-efb-white"
      />
      <Arrow x1={50} y1={127} x2={12} y2={127} className="text-efb-blue" />
      <Arrow x1={270} y1={127} x2={308} y2={127} className="text-efb-blue" />
      {zones.map((z) => (
        <g key={z.name} textAnchor="middle" fontSize="11">
          <text x={z.x} y="153" className="fill-efb-text">
            {z.name}
          </text>
          <text x={z.x} y="168" className={`${MONO} ${z.tone}`}>
            {z.note}
          </text>
        </g>
      ))}
    </Illustration>
  );
}

function CrosswindDiagram() {
  return (
    <Illustration
      src={crosswindImg}
      label="Soldan esen yan rüzgârda uçak pist eksenini burnu rüzgâra dönük izler; teker koymadan hemen önce burun pist eksenine alınır."
    >
      <g strokeWidth="1.25" strokeDasharray="2 3" className="stroke-efb-cyan">
        <line x1="160" y1="102" x2="160" y2="113" />
        <line x1="160" y1="167" x2="160" y2="180" />
      </g>

      <text x="12" y="34" fontSize="13" className={`${MONO} fill-efb-blue`}>
        Rüzgâr
      </text>
      <Arrow x1={12} y1={43} x2={66} y2={43} className="text-efb-blue" />

      <text x="198" y="42" fontSize="13" className={`${MONO} fill-efb-green`}>
        2. De-crab
      </text>
      <g fontSize="11" className="fill-efb-text">
        <text x="198" y="57">
          Teker koymadan
        </text>
        <text x="198" y="71">
          önce burun eksende
        </text>
      </g>

      <text x="198" y="126" fontSize="13" className={`${MONO} fill-efb-amber`}>
        1. Crab
      </text>
      <g fontSize="11" className="fill-efb-text">
        <text x="198" y="141">
          Burun rüzgâra dönük,
        </text>
        <text x="198" y="155">
          yol pist ekseninde
        </text>
      </g>
    </Illustration>
  );
}

function WakeTurbulenceDiagram() {
  return (
    <Illustration
      src={wakeImg}
      label="Öndeki büyük uçağın girdapları kendi süzülüş yolunun altına çöker. Arkadaki uçak bu yolun üstünde kalır ve daha ileriye teker koyar."
    >
      <Arrow x1={108} y1={44} x2={150} y2={62} className="text-efb-green" />
      <text x="116" y="32" fontSize="13" className={`${MONO} fill-efb-green`}>
        Sen: yolun üstünde kal
      </text>

      <text x="10" y="134" fontSize="13" className={`${MONO} fill-efb-amber`}>
        Girdap
      </text>
      <text x="10" y="148" fontSize="11" className="fill-efb-text">
        aşağı çöker
      </text>

      <circle cx="176" cy="157" r="3.5" className="fill-efb-amber" />
      <circle cx="292" cy="157" r="3.5" className="fill-efb-green" />
      <g fontSize="11" className="fill-efb-text">
        <text x="176" y="173" textAnchor="middle">
          Onun teker noktası
        </text>
        <text x="312" y="173" textAnchor="end">
          Seninki ileride
        </text>
      </g>
    </Illustration>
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
