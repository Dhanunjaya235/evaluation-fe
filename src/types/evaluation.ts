export interface CategoryScore {
    score: number; // 0-100
    band: string; // e.g., "Excellent", "Good", "Average", "Poor"
    notes: string;
}

export interface ActionPlanItem {
    focus: string; // e.g., "engagement_interactivity"
    what_to_improve: string;
    why_it_matters: string;
    how_to_improve: string;
}

export interface EvaluationReport {
    overall_score: number; // 0-100
    overall_band: string; // e.g., "Good"
    summary: string;
    criteria: {
        clarity_understandability: CategoryScore;
        tone_style: CategoryScore;
        engagement_interactivity: CategoryScore;
        structure_organization: CategoryScore;
        content_accuracy_validity: CategoryScore;
        persuasion_influence: CategoryScore;
        language_quality: CategoryScore;
        speech_patterns: CategoryScore;
    };
    strengths: string[];
    improvement_areas: string[]; // Changed from 'improvements'
    action_plan: ActionPlanItem[];
}

export interface EvaluationResponse {
    evaluation_id: string; // UUID
    report_id: string; // UUID
    transcription: string;
    report: EvaluationReport;
}
