import React, { useState, useRef } from 'react';
import type { EvaluationReport as EvaluationReportType } from '../types/evaluation';
import { PrintView } from './PrintView';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
    LayoutDashboard,
    ListChecks,
    PieChart,
    Zap,
    TrendingUp,
    BookOpen,
    Mic2,
    Layout,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    Search,
    Target,
    Users,
    FileText,
    MessageCircle,
    Download
} from 'lucide-react';

interface EvaluationReportProps {
    report: EvaluationReportType;
    transcription?: string;
    filename?: string;
}

// --- Icons & Colors for 8 Criteria ---
const CRITERIA_CONFIG: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
    clarity_understandability: {
        icon: <Search className="w-5 h-5" />,
        color: 'from-blue-400 to-indigo-500',
        label: 'Clarity'
    },
    tone_style: {
        icon: <MessageCircle className="w-5 h-5" />,
        color: 'from-purple-400 to-pink-500',
        label: 'Tone & Style'
    },
    engagement_interactivity: {
        icon: <Users className="w-5 h-5" />,
        color: 'from-pink-500 to-rose-500',
        label: 'Engagement'
    },
    structure_organization: {
        icon: <Layout className="w-5 h-5" />,
        color: 'from-amber-400 to-orange-500',
        label: 'Structure'
    },
    content_accuracy_validity: {
        icon: <Target className="w-5 h-5" />,
        color: 'from-emerald-400 to-green-500',
        label: 'Accuracy'
    },
    persuasion_influence: {
        icon: <TrendingUp className="w-5 h-5" />,
        color: 'from-cyan-400 to-blue-500',
        label: 'Persuasion'
    },
    language_quality: {
        icon: <BookOpen className="w-5 h-5" />,
        color: 'from-violet-400 to-purple-500',
        label: 'Language'
    },
    speech_patterns: {
        icon: <Mic2 className="w-5 h-5" />,
        color: 'from-orange-400 to-red-500',
        label: 'Speech'
    },
};

// --- SVG Helpers ---
const getPolygonPoints = (data: number[], center: number, radius: number): string => {
    const angleStep = (Math.PI * 2) / data.length;
    return data.map((value, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const normalizedValue = value / 100;
        const x = center + Math.cos(angle) * (radius * normalizedValue);
        const y = center + Math.sin(angle) * (radius * normalizedValue);
        return `${x},${y}`;
    }).join(' ');
};

// --- Chart Components ---

// 1. Radar Chart (SVG) - Updated for 8 criteria
const RadarChart: React.FC<{ report: EvaluationReportType }> = ({ report }) => {
    const criteriaKeys = Object.keys(report.criteria) as Array<keyof typeof report.criteria>;
    const scores = criteriaKeys.map(key => report.criteria[key].score);
    const labels = criteriaKeys.map(key => CRITERIA_CONFIG[key]?.label || key);

    const size = 400;
    const center = size / 2;
    const radius = 140;
    const points = getPolygonPoints(scores, center, radius);

    return (
        <div className="relative flex justify-center items-center h-full">
            <svg width={size} height={size} className="overflow-visible">
                {[0.2, 0.4, 0.6, 0.8, 1].map((level, i) => (
                    <polygon
                        key={i}
                        points={getPolygonPoints(Array(8).fill(100), center, radius * level)}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="1"
                    />
                ))}
                {labels.map((_, i) => {
                    const angle = i * (Math.PI * 2) / 8 - Math.PI / 2;
                    return (
                        <line
                            key={i}
                            x1={center}
                            y1={center}
                            x2={center + Math.cos(angle) * radius}
                            y2={center + Math.sin(angle) * radius}
                            stroke="#e2e8f0"
                            strokeWidth="1"
                        />
                    );
                })}
                <polygon
                    points={points}
                    fill="rgba(59, 130, 246, 0.2)"
                    stroke="#3b82f6"
                    strokeWidth="3"
                    className="drop-shadow-lg"
                />
                {scores.map((value, i) => {
                    const angle = i * (Math.PI * 2) / 8 - Math.PI / 2;
                    const x = center + Math.cos(angle) * (radius * (value / 100));
                    const y = center + Math.sin(angle) * (radius * (value / 100));
                    const labelX = center + Math.cos(angle) * (radius + 40);
                    const labelY = center + Math.sin(angle) * (radius + 40);

                    return (
                        <g key={i}>
                            <circle cx={x} cy={y} r="5" fill="#3b82f6" className="stroke-white stroke-2" />
                            <text
                                x={labelX}
                                y={labelY}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                className="text-[10px] font-semibold fill-slate-500 uppercase"
                            >
                                {labels[i]}
                            </text>
                            {/* Value Pill */}
                            <rect x={x - 12} y={y - 25} width="24" height="16" rx="4" fill="#1e293b" />
                            <text x={x} y={y - 14} fill="white" fontSize="10" textAnchor="middle" fontWeight="bold">{value}</text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
};

// 2. Speedometer / Gauge (SVG)
const GaugeChart: React.FC<{ score: number; band: string }> = ({ score, band }) => {
    const radius = 80;
    const stroke = 20;
    const normalizedScore = score / 100;
    const circumference = Math.PI * radius;
    const strokeDashoffset = circumference * (1 - normalizedScore);

    return (
        <div className="relative w-48 h-32 flex justify-center overflow-hidden">
            <svg width="200" height="120" viewBox="0 0 200 120">
                <defs>
                    <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                </defs>
                {/* Background Arc */}
                <path
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                />
                {/* Foreground Arc */}
                <path
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke="url(#gaugeGradient)"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-1000 ease-out"
                />
            </svg>
            <div className="absolute bottom-0 text-center">
                <div className="text-4xl font-black text-slate-800">{score}</div>
                <div className="text-xs text-slate-500 uppercase font-semibold tracking-wider mb-2">{band}</div>
            </div>
        </div>
    );
};

// 3. Simple Bar Chart (CSS) - Updated for 8 criteria
const ComparativeBarChart: React.FC<{ report: EvaluationReportType }> = ({ report }) => {
    const criteriaKeys = Object.keys(report.criteria) as Array<keyof typeof report.criteria>;
    const data = criteriaKeys.map(key => ({
        label: CRITERIA_CONFIG[key]?.label || key,
        value: report.criteria[key].score,
        color: `bg-gradient-to-br ${CRITERIA_CONFIG[key]?.color || 'from-gray-400 to-gray-500'}`
    }));

    return (
        <div className="w-full h-64 flex items-end gap-3 justify-between px-4 pb-4">
            {data.map((item, i) => (
                <div key={i} className="flex flex-col items-center gap-2 group w-full h-full justify-end">
                    <div className="relative w-full max-w-[50px] h-full flex items-end rounded-t-xl overflow-hidden bg-slate-50">
                        <div
                            className={`w-full rounded-t-xl transition-all duration-1000 ease-out ${item.color} group-hover:opacity-90`}
                            style={{ height: `${item.value}%` }}
                        />
                        <div className="absolute top-2 w-full text-center text-xs font-bold text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                            {item.value}
                        </div>
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider text-center">{item.label}</span>
                </div>
            ))}
        </div>
    );
};

// 4. Doughnut Chart (SVG) - Updated for 8 criteria
const DoughnutChart: React.FC<{ report: EvaluationReportType }> = ({ report }) => {
    const criteriaKeys = Object.keys(report.criteria) as Array<keyof typeof report.criteria>;
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#a855f7', '#f97316'];

    const data = criteriaKeys.map((key, i) => ({
        label: CRITERIA_CONFIG[key]?.label || key,
        value: report.criteria[key].score,
        color: colors[i] || '#6b7280'
    }));

    const total = data.reduce((acc, curr) => acc + curr.value, 0);
    let cumulative = 0;

    return (
        <div className="relative w-48 h-48 mx-auto">
            <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                {data.map((item, i) => {
                    const startPercent = cumulative / total;
                    const valuePercent = item.value / total;
                    cumulative += item.value;

                    const c = 2 * Math.PI * 40;
                    const dashLen = valuePercent * c;
                    const gapLen = c - dashLen;
                    const offset = - (startPercent * c);

                    return (
                        <circle
                            key={i}
                            cx="50" cy="50" r="40"
                            fill="none"
                            stroke={item.color}
                            strokeWidth="15"
                            strokeDasharray={`${dashLen} ${gapLen}`}
                            strokeDashoffset={offset}
                            className="transition-all duration-1000"
                        />
                    );
                })}
                <g className="transform rotate-90 origin-center">
                    <text x="50" y="55" textAnchor="middle" className="text-[10px] font-bold fill-slate-500">SCORES</text>
                </g>
            </svg>
        </div>
    );
};


export const EvaluationReportV4: React.FC<EvaluationReportProps> = ({ report, filename }) => {
    const [activeTab, setActiveTab] = useState<'overview' | 'scores' | 'analysis' | 'action-plan'>('overview');
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);

    const tabs = [
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'scores', label: 'Detailed Scores', icon: <ListChecks className="w-4 h-4" /> },
        { id: 'analysis', label: 'Analysis', icon: <PieChart className="w-4 h-4" /> },
        { id: 'action-plan', label: 'Action Plan', icon: <Zap className="w-4 h-4" /> },
    ];

    const criteriaKeys = Object.keys(report.criteria) as Array<keyof typeof report.criteria>;

    const generatePDF = async () => {
        if (!printRef.current) return;

        setIsGeneratingPDF(true);

        try {
            const element = printRef.current;
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                onclone: (clonedDoc) => {
                    // Convert all oklch colors to rgb by forcing computed styles
                    const allElements = clonedDoc.querySelectorAll('*');
                    allElements.forEach((el) => {
                        const htmlEl = el as HTMLElement;
                        const computed = window.getComputedStyle(el);

                        // Force computed color values to override oklch
                        if (computed.color && computed.color !== 'rgba(0, 0, 0, 0)') {
                            htmlEl.style.color = computed.color;
                        }
                        if (computed.backgroundColor && computed.backgroundColor !== 'rgba(0, 0, 0, 0)') {
                            htmlEl.style.backgroundColor = computed.backgroundColor;
                        }
                        if (computed.borderColor && computed.borderColor !== 'rgba(0, 0, 0, 0)') {
                            htmlEl.style.borderColor = computed.borderColor;
                        }
                        if (computed.fill && computed.fill !== 'none') {
                            htmlEl.style.fill = computed.fill;
                        }
                        if (computed.stroke && computed.stroke !== 'none') {
                            htmlEl.style.stroke = computed.stroke;
                        }
                    });
                },
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 0;

            // Calculate how many pages we need
            const pageHeight = imgHeight * ratio;
            let heightLeft = pageHeight;
            let position = 0;

            // Add first page
            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            heightLeft -= pdfHeight;

            // Add additional pages if content is longer than one page
            while (heightLeft > 0) {
                position = heightLeft - pageHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', imgX, position, imgWidth * ratio, imgHeight * ratio);
                heightLeft -= pdfHeight;
            }

            pdf.save(`Evaluation_Report_${filename || report.overall_score}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF. Please try again.');
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-2 sm:p-6 bg-slate-50 min-h-screen">

            {/* --- Header --- */}
            <div className="mb-8 flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Evaluation Report</h1>
                    <p className="text-slate-500 font-medium">Detailed breakdown of your speech performance</p>
                </div>
                <button
                    onClick={generatePDF}
                    disabled={isGeneratingPDF}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full font-bold text-sm shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isGeneratingPDF ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Download className="w-4 h-4" />
                            Download PDF
                        </>
                    )}
                </button>
            </div>

            {/* --- Navigation Tabs --- */}
            <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`
                            flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 whitespace-nowrap
                            ${activeTab === tab.id
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-105'
                                : 'bg-white text-slate-500 hover:bg-white hover:text-blue-600 hover:shadow-md'
                            }
                        `}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* --- TAB CONTENT --- */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">

                {/* 1. OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Top Card: Summary + Gauge */}
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col lg:flex-row items-center gap-12 group hover:border-blue-300 hover:shadow-xl hover:scale-[1.01] transition-all duration-300">
                            <div className="flex-1 space-y-4">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider">
                                    <FileText className="w-3 h-3" /> Executive Summary
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800 leading-tight">
                                    Performance Analysis
                                </h2>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    {report.summary}
                                </p>
                            </div>
                            <div className="flex-shrink-0">
                                <GaugeChart score={report.overall_score} band={report.overall_band} />
                            </div>
                        </div>

                        {/* Radar Chart */}
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 min-h-[550px] flex flex-col items-center justify-center group hover:border-blue-300 hover:shadow-xl hover:scale-[1.01] transition-all duration-300">
                            <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2 self-start">
                                <TrendingUp className="w-5 h-5 text-blue-500" /> Performance Radar
                            </h3>
                            <RadarChart report={report} />
                        </div>
                    </div>
                )}

                {/* 2. DETAILED SCORES TAB */}
                {activeTab === 'scores' && (
                    <div className="space-y-8">
                        {/* Comparison Bar Chart */}
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 group hover:border-blue-300 hover:shadow-xl transition-all duration-300">
                            <h3 className="text-lg font-bold text-slate-700 mb-6">Metric Comparison</h3>
                            <ComparativeBarChart report={report} />
                        </div>

                        {/* Metric Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {criteriaKeys.map((key, i) => {
                                const criterion = report.criteria[key];
                                const config = CRITERIA_CONFIG[key];

                                return (
                                    <div key={i} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:border-blue-300 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex flex-col">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className={`p-3 rounded-2xl bg-gradient-to-br ${config?.color || 'from-gray-400 to-gray-500'} text-white shadow-md`}>
                                                {config?.icon || <Target className="w-5 h-5" />}
                                            </div>
                                            <div className="text-2xl font-black text-slate-800">{criterion.score}</div>
                                        </div>
                                        <h4 className="font-bold text-slate-700 mb-1">{config?.label || key}</h4>
                                        <div className="text-xs font-semibold text-blue-600 mb-3">{criterion.band}</div>
                                        <div className="w-full bg-slate-100 h-2 rounded-full mb-4 overflow-hidden">
                                            <div
                                                className={`h-full bg-gradient-to-r ${config?.color || 'from-gray-400 to-gray-500'} transition-all duration-1000`}
                                                style={{ width: `${criterion.score}%` }}
                                            />
                                        </div>
                                        <p className="text-xs text-slate-500 leading-relaxed font-medium">
                                            {criterion.notes}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* 3. ANALYSIS TAB */}
                {activeTab === 'analysis' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Col: Lists */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:border-green-300 hover:shadow-xl transition-all duration-300">
                                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-6">
                                    <CheckCircle2 className="w-6 h-6 text-green-500" /> Key Strengths
                                </h3>
                                <div className="space-y-3">
                                    {report.strengths.map((s, i) => (
                                        <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-green-50 border border-green-100">
                                            <div className="w-6 h-6 rounded-full bg-green-200 flex items-center justify-center text-green-700 font-bold text-xs mt-0.5">{i + 1}</div>
                                            <p className="text-slate-700 text-sm font-medium">{s}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:border-rose-300 hover:shadow-xl transition-all duration-300">
                                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-6">
                                    <AlertCircle className="w-6 h-6 text-rose-500" /> Areas for Improvement
                                </h3>
                                <div className="space-y-3">
                                    {report.improvement_areas.map((s, i) => (
                                        <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-rose-50 border border-rose-100">
                                            <div className="w-6 h-6 rounded-full bg-rose-200 flex items-center justify-center text-rose-700 font-bold text-xs mt-0.5">{i + 1}</div>
                                            <p className="text-slate-700 text-sm font-medium">{s}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right Col: Doughnut Chart */}
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 flex flex-col items-center">
                            <h3 className="font-bold text-slate-700 mb-8 self-center">Score Distribution</h3>
                            <DoughnutChart report={report} />
                            <div className="mt-8 w-full space-y-3">
                                {criteriaKeys.map((key, i) => {
                                    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-amber-500', 'bg-emerald-500', 'bg-cyan-500', 'bg-violet-500', 'bg-orange-500'];
                                    return (
                                        <div key={i} className="flex justify-between items-center text-sm">
                                            <span className="font-medium text-slate-600 flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${colors[i] || 'bg-gray-500'}`} /> {CRITERIA_CONFIG[key]?.label || key}
                                            </span>
                                            <span className="font-bold">{report.criteria[key].score}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* 4. ACTION PLAN TAB */}
                {activeTab === 'action-plan' && (
                    <div className="max-w-4xl mx-auto py-8">
                        {/* Header */}
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-black text-slate-800 mb-4">Your Personalized Action Map</h2>
                            <p className="text-slate-500 max-w-2xl mx-auto">Follow these stepped recommendations to improve your score. Focus on one step at a time for best results.</p>
                        </div>

                        <div className="relative space-y-12 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                            {report.action_plan.map((item, i) => (
                                <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">

                                    {/* Icon / Number */}
                                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-blue-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 text-white font-bold z-10 group-hover:scale-110 transition-transform duration-300">
                                        {i + 1}
                                    </div>

                                    {/* Content Card */}
                                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-blue-200 transition-all duration-300 group-hover:-translate-y-1">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="font-bold text-lg text-slate-800">{item.what_to_improve}</h3>
                                            <span className="text-xs font-bold px-2 py-1 bg-blue-50 text-blue-600 rounded-full uppercase tracking-wider">Step {i + 1}</span>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="relative pl-4 border-l-2 border-slate-200 group-hover:border-blue-400 transition-colors">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Why this matters</span>
                                                <p className="text-sm text-slate-600 leading-relaxed italic">"{item.why_it_matters}"</p>
                                            </div>

                                            <div className="bg-slate-50 p-4 rounded-xl">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 flex items-center gap-1">
                                                    <Zap className="w-3 h-3 text-amber-500" /> Actionable Step
                                                </span>
                                                <p className="text-sm text-slate-700 font-medium leading-relaxed">{item.how_to_improve}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Timeline Footer */}
                        <div className="mt-16 text-center">
                            <div className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-full font-bold shadow-lg hover:shadow-xl transition-all cursor-pointer group">
                                Start Your Journey <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </div>
                )}

            </div>

            {/* Hidden Print View for PDF Generation */}
            <PrintView ref={printRef} report={report} criteriaKeys={criteriaKeys} RadarChart={RadarChart} />
        </div>
    );
};

