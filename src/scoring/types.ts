export type FeedbackLevel = 'perfect' | 'good' | 'ok' | 'bad' | 'miss';

export interface ParamScore {
    /** The param dot-path */
    path: string;
    /** Human label */
    label: string;
    /** 0–1 accuracy for this param */
    accuracy: number;
    /** Feedback tier */
    level: FeedbackLevel;
    /** Human-readable hint (e.g. "cutoff too low") */
    hint: string;
    /** The target value */
    targetValue: number;
    /** The user's value */
    userValue: number;
}

export interface RoundScore {
    /** Weighted overall accuracy 0–1 */
    accuracy: number;
    /** Time bonus multiplier (1.0 = no bonus, up to ~1.2) */
    timeMultiplier: number;
    /** Final score 0–100 */
    finalScore: number;
    /** Letter grade */
    grade: string;
    /** Per-param breakdowns */
    params: ParamScore[];
    /** Time taken in seconds */
    timeTaken: number;
}
