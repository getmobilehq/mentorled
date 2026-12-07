'use client';

import React from 'react';
import { Banner, EvaluationResult } from '@/components/mentorled';
import { words } from '@/lib/labels';
import type { MicroshipEvaluationResult } from '@/types';

/** The microship rule (backend/app/agents/screening_agent.py): progress at a weighted 3.0 of 4, borderline from 2.5. */
export const MICROSHIP_THRESHOLD = 3.0;

const CRITERIA: Array<[keyof MicroshipEvaluationResult['scores'], string]> = [
  ['technical_execution', 'Technical execution (40%)'],
  ['execution_discipline', 'Execution discipline (25%)'],
  ['professional_behavior', 'Professional behaviour (25%)'],
  ['instruction_following', 'Instruction following (10%)'],
];

/** A microship evaluation as a Mentorled EvaluationResult: score of 4, threshold, criteria, evidence and reasoning. */
export function MicroshipEvaluation({ evaluation }: { evaluation: MicroshipEvaluationResult }) {
  const e = evaluation;
  return (
    <EvaluationResult
      score={Number(e.weighted_score.toFixed(2))}
      max={4}
      threshold={MICROSHIP_THRESHOLD}
      reviewMargin={-1}
      criteria={CRITERIA.map(([key, label]) => ({ label, value: Number(e.scores?.[key] ?? 0), max: 4 }))}
      reasoning={e.reasoning}
      recommendation={words(e.outcome)}
      confidence={e.confidence != null ? Math.round(e.confidence * 100) : undefined}
      evaluator="Assisted evaluation"
    >
      {e.outcome === 'borderline' && (
        <Banner tone="warning" title="Borderline: between 2.5 and 3.0">
          Open the submission before deciding. Borderline applicants are decided one at a time, never in a batch.
        </Banner>
      )}
      {e.disqualifiers && e.disqualifiers.length > 0 && (
        <Banner tone="danger" title="Disqualifiers">
          <ul className="list-disc space-y-1 pl-5">
            {e.disqualifiers.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </Banner>
      )}
      {e.evidence &&
        Object.entries(e.evidence).map(([key, value]) =>
          value ? (
            <div className="ml-eval__block" key={key}>
              <h4>{words(key)} evidence</h4>
              <p>{value}</p>
            </div>
          ) : null
        )}
      {e.strengths && e.strengths.length > 0 && (
        <div className="ml-eval__block">
          <h4>Strengths</h4>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {e.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      {e.concerns && e.concerns.length > 0 && (
        <div className="ml-eval__block">
          <h4>Concerns</h4>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {e.concerns.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
      )}
    </EvaluationResult>
  );
}
