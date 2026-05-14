/**
 * @claude-flow/browser - Workflow Templates
 * Pre-built workflow templates for common browser automation tasks
 */
export interface WorkflowTemplate {
    id: string;
    name: string;
    description: string;
    category: WorkflowCategory;
    steps: WorkflowStep[];
    variables: WorkflowVariable[];
    tags: string[];
    estimatedDuration: number;
    successRate?: number;
}
export type WorkflowCategory = 'authentication' | 'data-extraction' | 'form-submission' | 'navigation' | 'testing' | 'monitoring';
export interface WorkflowStep {
    id: string;
    action: BrowserAction;
    target?: string;
    value?: string;
    waitAfter?: number;
    optional?: boolean;
    onError?: 'continue' | 'abort' | 'retry';
    maxRetries?: number;
    condition?: string;
}
export type BrowserAction = 'open' | 'click' | 'fill' | 'type' | 'press' | 'select' | 'check' | 'uncheck' | 'hover' | 'scroll' | 'wait' | 'screenshot' | 'snapshot' | 'get' | 'eval' | 'assert';
export interface WorkflowVariable {
    name: string;
    type: 'string' | 'number' | 'boolean' | 'selector';
    required: boolean;
    default?: string | number | boolean;
    description: string;
    sensitive?: boolean;
}
export interface WorkflowExecution {
    templateId: string;
    variables: Record<string, unknown>;
    status: 'pending' | 'running' | 'completed' | 'failed';
    currentStep: number;
    results: WorkflowStepResult[];
    startedAt: string;
    completedAt?: string;
    error?: string;
}
export interface WorkflowStepResult {
    stepId: string;
    success: boolean;
    duration: number;
    data?: unknown;
    error?: string;
    retries?: number;
}
export declare const WORKFLOW_TEMPLATES: WorkflowTemplate[];
export declare class WorkflowManager {
    private templates;
    private executions;
    constructor();
    /**
     * Get all available templates
     */
    listTemplates(category?: WorkflowCategory): WorkflowTemplate[];
    /**
     * Get a specific template
     */
    getTemplate(id: string): WorkflowTemplate | undefined;
    /**
     * Register a custom template
     */
    registerTemplate(template: WorkflowTemplate): void;
    /**
     * Search templates by tags
     */
    searchTemplates(query: string): WorkflowTemplate[];
    /**
     * Validate variables for a template
     */
    validateVariables(templateId: string, variables: Record<string, unknown>): {
        valid: boolean;
        errors: string[];
    };
    /**
     * Interpolate variables in step values
     */
    interpolateStep(step: WorkflowStep, variables: Record<string, unknown>): WorkflowStep;
    /**
     * Get execution status
     */
    getExecution(executionId: string): WorkflowExecution | undefined;
}
export declare function getWorkflowManager(): WorkflowManager;
export declare function listWorkflows(category?: WorkflowCategory): WorkflowTemplate[];
export declare function getWorkflow(id: string): WorkflowTemplate | undefined;
//# sourceMappingURL=workflow-templates.d.ts.map