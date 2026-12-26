// src/components/academy/DailyKnowledgeCard.tsx — EFB Pilot Akademi Günün Havacılık Bilgisi Kartı

import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Lightbulb,
  MessageCircleQuestion,
  Plane,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { DataField } from '@/components/ui/DataField';
import { Panel } from '@/components/ui/Panel';
import { AIRCRAFT_IMAGES } from '@/data/aircraft-images';
import type { KeyPoint } from '@/data/cadet-knowledge';
import {
  getKnowledgeCardByIndex,
  getTodayKnowledgeCardIndex,
  getTotalKnowledgeCardsCount,
} from '@/lib/cadet';
import { KnowledgeDiagram } from './KnowledgeDiagram';

function KeyPointList({ points }: { points: KeyPoint[] }) {
  return (
    <ul className="space-y-1.5">
      {points.map((p) => (
        <li key={`${p.label}-${p.text}`} className="text-sm text-efb-text leading-relaxed">
          <strong className="font-semibold text-efb-white">{p.label}: </strong>
          {p.text}
        </li>
      ))}
    </ul>
  );
}

function CommonMistake({ text }: { text: string }) {
  return (
    <div className="px-2.5 py-2 rounded bg-efb-amber/10 border border-efb-amber/30 flex items-start gap-2">
      <Lightbulb className="w-3.5 h-3.5 text-efb-amber mt-1 shrink-0" aria-hidden="true" />
      <p className="text-sm text-efb-text leading-relaxed">
        <strong className="text-efb-amber font-semibold">Sık yapılan hata: </strong>
        {text}
      </p>
    </div>
  );
}

function RevealButton({
  open,
  onToggle,
  showLabel,
  hideLabel,
}: {
  open: boolean;
  onToggle: () => void;
  showLabel: string;
  hideLabel: string;
}) {
  const Icon = open ? EyeOff : Eye;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-efb-panel2 hover:bg-efb-line border border-efb-line font-mono text-xs text-efb-cyan font-semibold transition-colors"
    >
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{open ? hideLabel : showLabel}</span>
    </button>
  );
}

export function DailyKnowledgeCard() {
  const todayIdx = getTodayKnowledgeCardIndex();
  const [currentIndex, setCurrentIndex] = useState<number>(todayIdx);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [showFollowUp, setShowFollowUp] = useState<boolean>(false);

  const total = getTotalKnowledgeCardsCount();
  const card = getKnowledgeCardByIndex(currentIndex);
  const isToday = currentIndex === todayIdx;
  const aircraftImage = AIRCRAFT_IMAGES[card.id];

  const goTo = (index: number) => {
    setShowAnswer(false);
    setShowFollowUp(false);
    setCurrentIndex((index + total) % total);
  };

  const handlePrev = () => goTo(currentIndex - 1);
  const handleNext = () => goTo(currentIndex + 1);
  const handleResetToday = () => goTo(todayIdx);

  return (
    <Panel accent={card.badgeColor} className="p-4 space-y-3">
      {/* Üst Bar: Günün Bilgisi Başlığı + Kart Gezinti Kontrolleri */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-efb-muted shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-efb-white">
            Pilot Akademi // Günün Havacılık Bilgisi
          </span>
          {isToday && (
            <span className="px-1.5 py-0.2 rounded bg-efb-panel2 border border-efb-line text-micro font-mono font-bold text-efb-text uppercase">
              Bugün
            </span>
          )}
        </div>

        {/* Gezinme Kontrolleri (<, >, Bugün, Sayaç) */}
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="text-efb-muted text-label">
            {currentIndex + 1} / {total}
          </span>
          <div className="flex items-center rounded border border-efb-line bg-efb-bg/80 p-0.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Önceki Bilgi"
              className="p-1 rounded text-efb-muted hover:text-efb-white hover:bg-efb-panel transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {!isToday && (
              <button
                type="button"
                onClick={handleResetToday}
                title="Bugünün Kartına Dön"
                className="px-1.5 py-0.5 text-label text-efb-cyan hover:underline font-bold"
              >
                <RotateCcw className="w-3 h-3 inline mr-0.5" aria-hidden="true" />
                Bugün
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Sonraki Bilgi"
              className="p-1 rounded text-efb-muted hover:text-efb-white hover:bg-efb-panel transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Kart Rozeti + Başlık */}
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={`px-2 py-0.5 rounded border text-label font-mono font-bold uppercase tracking-wider ${
              card.badgeColor === 'cyan'
                ? 'bg-efb-blue/15 text-efb-blue border-efb-blue/40'
                : card.badgeColor === 'amber'
                  ? 'bg-efb-amber/15 text-efb-amber border-efb-amber/40'
                  : card.badgeColor === 'green'
                    ? 'bg-efb-green/15 text-efb-green border-efb-green/40'
                    : 'bg-efb-magenta/15 text-efb-magenta border-efb-magenta/40'
            }`}
          >
            {card.badgeText}
          </span>
          <span className="text-xs font-mono text-efb-muted">{card.subtitle}</span>
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-efb-white leading-snug">
          {card.title}
        </h3>
      </div>

      {/* ================= 1. TÜR: UÇAK TANIMA KARTI (AIRCRAFT SPEC) ================= */}
      {card.aircraftSpec && (
        <div className="space-y-3">
          {aircraftImage && (
            <figure>
              <img
                src={aircraftImage}
                alt={`${card.title} uçağının yandan temsili çizimi`}
                width={1200}
                height={360}
                className="block w-full h-auto"
              />
              <figcaption className="text-right font-mono text-micro text-efb-muted">
                Temsili çizim
              </figcaption>
            </figure>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <DataField wrap label="Motor" value={card.aircraftSpec.engineModel} />
            <DataField wrap label="İtki (motor başına)" value={card.aircraftSpec.engineThrust} />
            <DataField wrap label="Koltuk (THY)" value={card.aircraftSpec.seatingCapacity} />
            <DataField wrap label="Azami kalkış ağırlığı" value={card.aircraftSpec.maxTakeoffWeight} />
            <DataField
              wrap
              label="Menzil / hız"
              value={`${card.aircraftSpec.range} · ${card.aircraftSpec.cruiseSpeed}`}
            />
            <DataField wrap label="Kanat açıklığı" value={card.aircraftSpec.wingspan} />
          </div>

          <div className="bg-efb-bg/60 border border-efb-line rounded p-2.5 space-y-1">
            <div className="font-mono text-label uppercase tracking-wider text-efb-muted flex items-center gap-1.5">
              <Plane className="w-3 h-3 text-efb-muted" aria-hidden="true" />
              <span>THY filosundaki görevi</span>
            </div>
            <p className="text-sm text-efb-text leading-relaxed">{card.aircraftSpec.thyFleetRole}</p>
          </div>

          <div className="bg-efb-panel2 border border-efb-line rounded p-2.5 space-y-1">
            <div className="font-mono text-label uppercase tracking-wider text-efb-muted font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-efb-muted" aria-hidden="true" />
              <span>Mülakatta işine yarar</span>
            </div>
            <p className="text-sm text-efb-white leading-relaxed">{card.aircraftSpec.interviewTip}</p>
          </div>
        </div>
      )}

      {/* ================= 2. TÜR: MÜLAKAT TERİM KARTI (AVIATION TERM) ================= */}
      {card.aviationTerm && (
        <div className="space-y-2.5">
          {card.diagram && <KnowledgeDiagram name={card.diagram} />}
          <div className="bg-efb-bg/70 border border-efb-line rounded p-3 space-y-2">
            <div className="font-mono text-label uppercase tracking-wider text-efb-muted flex items-center gap-1.5">
              <BookOpen className="w-3 h-3 text-efb-green" aria-hidden="true" />
              <span>Tanım</span>
            </div>
            <p className="text-sm text-efb-text leading-relaxed">{card.aviationTerm.shortDefinition}</p>
            <KeyPointList points={card.aviationTerm.keyPoints} />
          </div>

          <div className="bg-efb-green/10 border border-efb-green/35 rounded p-3 space-y-1.5">
            <div className="font-mono text-label uppercase tracking-wider text-efb-green font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mülakatta böyle anlat</span>
            </div>
            <p className="text-sm text-efb-white leading-relaxed">
              {card.aviationTerm.interviewAnswer}
            </p>
          </div>

          <CommonMistake text={card.aviationTerm.commonMistake} />
        </div>
      )}

      {/* ================= 3. TÜR: TEKNİK MÜLAKAT SORUSU (TECHNICAL QA) ================= */}
      {card.technicalQa && (
        <div className="space-y-3">
          <div className="bg-efb-magenta/5 border border-efb-magenta/30 rounded p-3 space-y-2">
            <div className="font-mono text-label uppercase tracking-wider text-efb-magenta font-bold flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Soru // {card.technicalQa.category}</span>
            </div>
            <p className="text-body font-medium text-efb-white leading-relaxed">
              {card.technicalQa.question}
            </p>
            <p className="text-sm text-efb-muted leading-relaxed">İpucu: {card.technicalQa.hint}</p>
          </div>

          <RevealButton
            open={showAnswer}
            onToggle={() => setShowAnswer((prev) => !prev)}
            showLabel="Cevabı Gör"
            hideLabel="Cevabı Gizle"
          />

          {showAnswer && (
            <div className="space-y-2.5 animate-fade-in">
              <div className="p-3 rounded bg-efb-bg/80 border border-efb-magenta/40 space-y-2.5">
                <div className="font-mono text-label uppercase tracking-wider text-efb-magenta font-bold">
                  Mülakatta böyle anlat
                </div>
                <p className="text-sm text-efb-white leading-relaxed">{card.technicalQa.shortAnswer}</p>
                <KeyPointList points={card.technicalQa.keyPoints} />
                {card.diagram && <KnowledgeDiagram name={card.diagram} />}
              </div>
              <CommonMistake text={card.technicalQa.commonMistake} />
            </div>
          )}
        </div>
      )}

      {/* Takip sorusu: soru kartında ancak ana cevap açıldıktan sonra gelir */}
      {(!card.technicalQa || showAnswer) && (
        <div className="border-t border-efb-line pt-3 space-y-2.5">
          <div className="font-mono text-label uppercase tracking-wider text-efb-muted font-bold flex items-center gap-1.5">
            <MessageCircleQuestion className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kaptan bunu da sorabilir</span>
          </div>
          <p className="text-body font-medium text-efb-white leading-relaxed">
            {card.followUp.question}
          </p>
          <RevealButton
            open={showFollowUp}
            onToggle={() => setShowFollowUp((prev) => !prev)}
            showLabel="Bu Cevabı Gör"
            hideLabel="Bu Cevabı Gizle"
          />
          {showFollowUp && (
            <p className="p-3 rounded bg-efb-bg/80 border border-efb-line text-sm text-efb-white leading-relaxed animate-fade-in">
              {card.followUp.answer}
            </p>
          )}
        </div>
      )}

      <a
        href={card.source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-label text-efb-muted hover:text-efb-cyan underline underline-offset-2"
      >
        Kaynak: {card.source.label}
        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
      </a>
    </Panel>
  );
}
