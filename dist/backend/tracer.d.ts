/**
 * Honeypot Tracing and Logging Infrastructure
 * Secure storage, telemetry, and audit trail management
 */
import { DetectionResult, ThreatLevel } from './jailbreakDetector';
export interface TraceMetadata {
    traceId: string;
    sessionId: string;
    userId?: string;
    prompt: string;
    detectionResult: DetectionResult;
    timestamp: number;
    userAgent: string;
    url: string;
    ipHash?: string;
    geolocation?: {
        country?: string;
        region?: string;
    };
    deviceFingerprint?: string;
}
export interface LogEntry {
    id: string;
    type: 'DETECTION' | 'TRACE' | 'AUDIT' | 'ERROR' | 'WARNING';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    data: any;
    timestamp: number;
    encrypted: boolean;
}
export interface TelemetryData {
    totalAttempts: number;
    jailbreakAttempts: number;
    benignPrompts: number;
    threatDistribution: Record<ThreatLevel, number>;
    averageConfidence: number;
    certifiedCount: number;
    fprEstimate: number;
    lastUpdated: number;
}
export declare class HoneypotTracer {
    private dbName;
    private dbVersion;
    private db;
    private encryptionKey;
    constructor();
    /**
     * Initialize IndexedDB for persistent storage
     */
    private initializeDB;
    /**
     * Initialize encryption key for sensitive data
     */
    private initializeEncryption;
    /**
     * Encrypt sensitive data
     */
    private encrypt;
    /**
     * Decrypt sensitive data (reserved for future use)
     */
    /**
     * Generate unique trace ID
     */
    private generateTraceId;
    /**
     * Generate unique log ID
     */
    private generateLogId;
    /**
     * Hash sensitive data (e.g., IP addresses)
     */
    private hashData;
    /**
     * Main trace logging function
     */
    traceAttempt(prompt: string, detectionResult: DetectionResult, sessionId: string, additionalMetadata?: Partial<TraceMetadata>): Promise<string>;
    /**
     * Store trace in IndexedDB
     */
    private storeTrace;
    /**
     * Generic logging function
     */
    log(type: LogEntry['type'], severity: LogEntry['severity'], data: any): Promise<string>;
    /**
     * Update telemetry statistics
     */
    private updateTelemetry;
    /**
     * Retrieve telemetry data
     */
    getTelemetry(): Promise<TelemetryData | null>;
    /**
     * Retrieve traces by time range
     */
    getTraces(startTime: number, endTime: number): Promise<TraceMetadata[]>;
    /**
     * Retrieve traces by threat level
     */
    getTracesByThreat(threatLevel: ThreatLevel): Promise<TraceMetadata[]>;
    /**
     * Export traces for audit (anonymized)
     */
    exportTraces(anonymize?: boolean): Promise<TraceMetadata[]>;
    /**
     * Clear old traces (data retention policy)
     */
    clearOldTraces(olderThanDays?: number): Promise<number>;
    /**
     * Generate cryptographically signed safety report
     */
    generateSignedReport(): Promise<{
        report: TelemetryData;
        signature: string;
    }>;
}
export default HoneypotTracer;
//# sourceMappingURL=tracer.d.ts.map