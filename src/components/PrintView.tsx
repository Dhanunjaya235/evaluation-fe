import React from 'react';
import type { EvaluationReport as EvaluationReportType } from '../types/evaluation';

interface PrintViewProps {
    report: EvaluationReportType;
    criteriaKeys: Array<keyof EvaluationReportType['criteria']>;
    RadarChart: React.ComponentType<{ report: EvaluationReportType }>;
}

// Print view with ONLY inline styles to avoid oklch color issues
export const PrintView = React.forwardRef<HTMLDivElement, PrintViewProps>(
    ({ report, criteriaKeys, RadarChart }, ref) => {
        const CRITERIA_LABELS: Record<string, string> = {
            clarity_understandability: 'Clarity',
            tone_style: 'Tone & Style',
            engagement_interactivity: 'Engagement',
            structure_organization: 'Structure',
            content_accuracy_validity: 'Accuracy',
            persuasion_influence: 'Persuasion',
            language_quality: 'Language',
            speech_patterns: 'Speech',
        };

        return (
            <div ref={ref} style={{ position: 'fixed', left: '-9999px', top: '0', width: '210mm', backgroundColor: '#ffffff', padding: '32px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                {/* PDF Header */}
                <div style={{ marginBottom: '32px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '24px' }}>
                    <h1 style={{ fontSize: '36px', fontWeight: '900', color: '#1e293b', marginBottom: '8px', margin: '0 0 8px 0' }}>Evaluation Report</h1>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: '#2563eb', margin: '8px 0' }}>Score: {report.overall_score} ({report.overall_band})</div>
                    <p style={{ color: '#475569', marginTop: '8px', margin: '8px 0 0 0' }}>{report.summary}</p>
                </div>

                {/* Overview Section */}
                <div style={{ marginBottom: '48px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '24px', borderBottom: '2px solid #bfdbfe', paddingBottom: '8px', margin: '0 0 24px 0' }}>Overview</h2>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
                        <RadarChart report={report} />
                    </div>
                </div>

                {/* Detailed Scores Section */}
                <div style={{ marginBottom: '48px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '24px', borderBottom: '2px solid #bfdbfe', paddingBottom: '8px', margin: '0 0 24px 0' }}>Detailed Scores</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                        {criteriaKeys.map((key, i) => {
                            const criterion = report.criteria[key];
                            const label = CRITERIA_LABELS[key] || key;
                            return (
                                <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <h3 style={{ fontWeight: '700', color: '#334155', margin: 0 }}>{label}</h3>
                                        <span style={{ fontSize: '20px', fontWeight: '900', color: '#1e293b' }}>{criterion.score}</span>
                                    </div>
                                    <div style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb', marginBottom: '8px' }}>{criterion.band}</div>
                                    <div style={{ width: '100%', backgroundColor: '#f1f5f9', height: '8px', borderRadius: '9999px', marginBottom: '8px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', backgroundColor: '#3b82f6', borderRadius: '9999px', width: `${criterion.score}%` }} />
                                    </div>
                                    <p style={{ fontSize: '12px', color: '#475569', margin: 0 }}>{criterion.notes}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Analysis Section */}
                <div style={{ marginBottom: '48px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '24px', borderBottom: '2px solid #bfdbfe', paddingBottom: '8px', margin: '0 0 24px 0' }}>Analysis</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        <div>
                            <h3 style={{ fontWeight: '700', color: '#15803d', marginBottom: '16px', margin: '0 0 16px 0' }}>Key Strengths</h3>
                            {report.strengths.map((s, i) => (
                                <div key={i} style={{ display: 'flex', gap: '8px', fontSize: '14px', color: '#334155', marginBottom: '8px' }}>
                                    <span style={{ fontWeight: '700' }}>{i + 1}.</span>
                                    <span>{s}</span>
                                </div>
                            ))}
                        </div>
                        <div>
                            <h3 style={{ fontWeight: '700', color: '#be123c', marginBottom: '16px', margin: '0 0 16px 0' }}>Areas for Improvement</h3>
                            {report.improvement_areas.map((s, i) => (
                                <div key={i} style={{ display: 'flex', gap: '8px', fontSize: '14px', color: '#334155', marginBottom: '8px' }}>
                                    <span style={{ fontWeight: '700' }}>{i + 1}.</span>
                                    <span>{s}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Action Plan Section */}
                <div style={{ marginBottom: '48px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '24px', borderBottom: '2px solid #bfdbfe', paddingBottom: '8px', margin: '0 0 24px 0' }}>Action Plan</h2>
                    {report.action_plan.map((item, i) => (
                        <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', marginBottom: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' }}>{i + 1}</div>
                                <h3 style={{ fontWeight: '700', fontSize: '18px', color: '#1e293b', margin: 0 }}>{item.what_to_improve}</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', paddingLeft: '44px' }}>
                                <div>
                                    <span style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Why this matters</span>
                                    <p style={{ fontSize: '14px', color: '#475569', fontStyle: 'italic', margin: 0 }}>"{item.why_it_matters}"</p>
                                </div>
                                <div>
                                    <span style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Actionable Step</span>
                                    <p style={{ fontSize: '14px', color: '#334155', fontWeight: '500', margin: 0 }}>{item.how_to_improve}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
);

PrintView.displayName = 'PrintView';
