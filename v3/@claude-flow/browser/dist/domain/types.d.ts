/**
 * @claude-flow/browser - Domain Types
 * Core type definitions for browser automation
 */
import { z } from 'zod';
export declare const ElementRefSchema: z.ZodString;
export type ElementRef = z.infer<typeof ElementRefSchema>;
export declare const SelectorSchema: z.ZodUnion<[z.ZodString, z.ZodString]>;
export type Selector = z.infer<typeof SelectorSchema>;
export interface SnapshotNode {
    role: string;
    name?: string;
    ref?: string;
    value?: string;
    description?: string;
    level?: number;
    checked?: boolean;
    disabled?: boolean;
    expanded?: boolean;
    selected?: boolean;
    children?: SnapshotNode[];
}
export interface Snapshot {
    tree: SnapshotNode;
    refs: Record<string, SnapshotNode>;
    url: string;
    title: string;
    timestamp: string;
}
export interface SnapshotOptions {
    interactive?: boolean;
    compact?: boolean;
    depth?: number;
    selector?: string;
}
export interface BrowserSession {
    id: string;
    createdAt: string;
    lastActivity: string;
    currentUrl?: string;
    cookies: Cookie[];
    localStorage: Record<string, string>;
    sessionStorage: Record<string, string>;
    history: string[];
    authState?: string;
}
export interface Cookie {
    name: string;
    value: string;
    domain?: string;
    path?: string;
    expires?: number;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: 'Strict' | 'Lax' | 'None';
}
export interface NetworkRoute {
    urlPattern: string;
    action: 'intercept' | 'abort' | 'mock';
    mockResponse?: {
        status?: number;
        headers?: Record<string, string>;
        body?: string | object;
    };
}
export interface NetworkRequest {
    url: string;
    method: string;
    headers: Record<string, string>;
    postData?: string;
    timestamp: string;
    status?: number;
    responseHeaders?: Record<string, string>;
}
export interface Viewport {
    width: number;
    height: number;
}
export interface DeviceDescriptor {
    name: string;
    viewport: Viewport;
    userAgent: string;
    deviceScaleFactor: number;
    isMobile: boolean;
    hasTouch: boolean;
}
export interface ActionResult<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    duration?: number;
    screenshot?: string;
}
export interface ClickResult extends ActionResult {
    data?: {
        clicked: boolean;
        position?: {
            x: number;
            y: number;
        };
    };
}
export interface FillResult extends ActionResult {
    data?: {
        filled: boolean;
        previousValue?: string;
        newValue: string;
    };
}
export interface ScreenshotResult extends ActionResult<string> {
    data?: string;
    path?: string;
}
export interface EvalResult<T = unknown> extends ActionResult<T> {
    data?: T;
}
export declare const OpenInputSchema: z.ZodObject<{
    url: z.ZodString;
    session: z.ZodOptional<z.ZodString>;
    waitUntil: z.ZodOptional<z.ZodEnum<["load", "domcontentloaded", "networkidle"]>>;
    headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    timeout: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    url: string;
    session?: string | undefined;
    waitUntil?: "load" | "domcontentloaded" | "networkidle" | undefined;
    headers?: Record<string, string> | undefined;
    timeout?: number | undefined;
}, {
    url: string;
    session?: string | undefined;
    waitUntil?: "load" | "domcontentloaded" | "networkidle" | undefined;
    headers?: Record<string, string> | undefined;
    timeout?: number | undefined;
}>;
export type OpenInput = z.infer<typeof OpenInputSchema>;
export declare const ClickInputSchema: z.ZodObject<{
    target: z.ZodUnion<[z.ZodString, z.ZodString]>;
    button: z.ZodOptional<z.ZodEnum<["left", "right", "middle"]>>;
    clickCount: z.ZodOptional<z.ZodNumber>;
    delay: z.ZodOptional<z.ZodNumber>;
    force: z.ZodOptional<z.ZodBoolean>;
    timeout: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    target: string;
    timeout?: number | undefined;
    button?: "left" | "right" | "middle" | undefined;
    clickCount?: number | undefined;
    delay?: number | undefined;
    force?: boolean | undefined;
}, {
    target: string;
    timeout?: number | undefined;
    button?: "left" | "right" | "middle" | undefined;
    clickCount?: number | undefined;
    delay?: number | undefined;
    force?: boolean | undefined;
}>;
export type ClickInput = z.infer<typeof ClickInputSchema>;
export declare const FillInputSchema: z.ZodObject<{
    target: z.ZodUnion<[z.ZodString, z.ZodString]>;
    value: z.ZodString;
    force: z.ZodOptional<z.ZodBoolean>;
    timeout: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    value: string;
    target: string;
    timeout?: number | undefined;
    force?: boolean | undefined;
}, {
    value: string;
    target: string;
    timeout?: number | undefined;
    force?: boolean | undefined;
}>;
export type FillInput = z.infer<typeof FillInputSchema>;
export declare const TypeInputSchema: z.ZodObject<{
    target: z.ZodUnion<[z.ZodString, z.ZodString]>;
    text: z.ZodString;
    delay: z.ZodOptional<z.ZodNumber>;
    timeout: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    target: string;
    text: string;
    timeout?: number | undefined;
    delay?: number | undefined;
}, {
    target: string;
    text: string;
    timeout?: number | undefined;
    delay?: number | undefined;
}>;
export type TypeInput = z.infer<typeof TypeInputSchema>;
export declare const PressInputSchema: z.ZodObject<{
    key: z.ZodString;
    delay: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    key: string;
    delay?: number | undefined;
}, {
    key: string;
    delay?: number | undefined;
}>;
export type PressInput = z.infer<typeof PressInputSchema>;
export declare const SnapshotInputSchema: z.ZodObject<{
    interactive: z.ZodOptional<z.ZodBoolean>;
    compact: z.ZodOptional<z.ZodBoolean>;
    depth: z.ZodOptional<z.ZodNumber>;
    selector: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    interactive?: boolean | undefined;
    compact?: boolean | undefined;
    depth?: number | undefined;
    selector?: string | undefined;
}, {
    interactive?: boolean | undefined;
    compact?: boolean | undefined;
    depth?: number | undefined;
    selector?: string | undefined;
}>;
export type SnapshotInput = z.infer<typeof SnapshotInputSchema>;
export declare const ScreenshotInputSchema: z.ZodObject<{
    path: z.ZodOptional<z.ZodString>;
    fullPage: z.ZodOptional<z.ZodBoolean>;
    clip: z.ZodOptional<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        x: number;
        y: number;
        width: number;
        height: number;
    }, {
        x: number;
        y: number;
        width: number;
        height: number;
    }>>;
}, "strip", z.ZodTypeAny, {
    path?: string | undefined;
    fullPage?: boolean | undefined;
    clip?: {
        x: number;
        y: number;
        width: number;
        height: number;
    } | undefined;
}, {
    path?: string | undefined;
    fullPage?: boolean | undefined;
    clip?: {
        x: number;
        y: number;
        width: number;
        height: number;
    } | undefined;
}>;
export type ScreenshotInput = z.infer<typeof ScreenshotInputSchema>;
export declare const WaitInputSchema: z.ZodObject<{
    selector: z.ZodOptional<z.ZodString>;
    timeout: z.ZodOptional<z.ZodNumber>;
    text: z.ZodOptional<z.ZodString>;
    url: z.ZodOptional<z.ZodString>;
    load: z.ZodOptional<z.ZodEnum<["load", "domcontentloaded", "networkidle"]>>;
    fn: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    url?: string | undefined;
    load?: "load" | "domcontentloaded" | "networkidle" | undefined;
    timeout?: number | undefined;
    text?: string | undefined;
    selector?: string | undefined;
    fn?: string | undefined;
}, {
    url?: string | undefined;
    load?: "load" | "domcontentloaded" | "networkidle" | undefined;
    timeout?: number | undefined;
    text?: string | undefined;
    selector?: string | undefined;
    fn?: string | undefined;
}>;
export type WaitInput = z.infer<typeof WaitInputSchema>;
export declare const EvalInputSchema: z.ZodObject<{
    script: z.ZodString;
    args: z.ZodOptional<z.ZodArray<z.ZodUnknown, "many">>;
}, "strip", z.ZodTypeAny, {
    script: string;
    args?: unknown[] | undefined;
}, {
    script: string;
    args?: unknown[] | undefined;
}>;
export type EvalInput = z.infer<typeof EvalInputSchema>;
export declare const GetInputSchema: z.ZodObject<{
    type: z.ZodEnum<["text", "html", "value", "attr", "title", "url", "count", "box"]>;
    target: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodString]>>;
    attribute: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: "value" | "url" | "text" | "html" | "attr" | "title" | "count" | "box";
    target?: string | undefined;
    attribute?: string | undefined;
}, {
    type: "value" | "url" | "text" | "html" | "attr" | "title" | "count" | "box";
    target?: string | undefined;
    attribute?: string | undefined;
}>;
export type GetInput = z.infer<typeof GetInputSchema>;
export declare const SetViewportInputSchema: z.ZodObject<{
    width: z.ZodNumber;
    height: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    width: number;
    height: number;
}, {
    width: number;
    height: number;
}>;
export type SetViewportInput = z.infer<typeof SetViewportInputSchema>;
export declare const SetDeviceInputSchema: z.ZodObject<{
    device: z.ZodString;
}, "strip", z.ZodTypeAny, {
    device: string;
}, {
    device: string;
}>;
export type SetDeviceInput = z.infer<typeof SetDeviceInputSchema>;
export declare const NetworkRouteInputSchema: z.ZodObject<{
    urlPattern: z.ZodString;
    abort: z.ZodOptional<z.ZodBoolean>;
    body: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>]>>;
    status: z.ZodOptional<z.ZodNumber>;
    headers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    urlPattern: string;
    status?: number | undefined;
    abort?: boolean | undefined;
    headers?: Record<string, string> | undefined;
    body?: string | {} | undefined;
}, {
    urlPattern: string;
    status?: number | undefined;
    abort?: boolean | undefined;
    headers?: Record<string, string> | undefined;
    body?: string | {} | undefined;
}>;
export type NetworkRouteInput = z.infer<typeof NetworkRouteInputSchema>;
export type BrowserEvent = {
    type: 'session:created';
    sessionId: string;
    timestamp: string;
} | {
    type: 'session:closed';
    sessionId: string;
    timestamp: string;
} | {
    type: 'page:navigated';
    url: string;
    title: string;
    timestamp: string;
} | {
    type: 'page:loaded';
    url: string;
    loadTime: number;
    timestamp: string;
} | {
    type: 'element:clicked';
    ref: string;
    selector?: string;
    timestamp: string;
} | {
    type: 'element:filled';
    ref: string;
    value: string;
    timestamp: string;
} | {
    type: 'snapshot:taken';
    refs: number;
    interactive: number;
    timestamp: string;
} | {
    type: 'screenshot:captured';
    path?: string;
    size: number;
    timestamp: string;
} | {
    type: 'network:intercepted';
    url: string;
    action: string;
    timestamp: string;
} | {
    type: 'error:occurred';
    message: string;
    stack?: string;
    timestamp: string;
};
export interface BrowserTrajectory {
    id: string;
    sessionId: string;
    goal: string;
    steps: BrowserTrajectoryStep[];
    startedAt: string;
    completedAt?: string;
    success?: boolean;
    verdict?: string;
}
export interface BrowserTrajectoryStep {
    action: string;
    input: Record<string, unknown>;
    result: ActionResult;
    snapshot?: Snapshot;
    timestamp: string;
}
export interface BrowserSwarmConfig {
    topology: 'hierarchical' | 'mesh' | 'star';
    maxSessions: number;
    sessionPrefix: string;
    sharedCookies?: boolean;
    coordinatorSession?: string;
}
export interface BrowserAgentConfig {
    sessionId: string;
    role: 'navigator' | 'scraper' | 'validator' | 'tester' | 'monitor';
    capabilities: string[];
    defaultTimeout: number;
    headless: boolean;
}
//# sourceMappingURL=types.d.ts.map