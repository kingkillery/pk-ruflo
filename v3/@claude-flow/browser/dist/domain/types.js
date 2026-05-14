/**
 * @claude-flow/browser - Domain Types
 * Core type definitions for browser automation
 */
import { z } from 'zod';
// ============================================================================
// Element Reference (from agent-browser snapshots)
// ============================================================================
export const ElementRefSchema = z.string().regex(/^@e\d+$/, 'Must be in format @e1, @e2, etc.');
export const SelectorSchema = z.union([
    ElementRefSchema,
    z.string().min(1), // CSS selector, text=, xpath=, etc.
]);
// ============================================================================
// Command Input Schemas
// ============================================================================
export const OpenInputSchema = z.object({
    url: z.string().url(),
    session: z.string().optional(),
    waitUntil: z.enum(['load', 'domcontentloaded', 'networkidle']).optional(),
    headers: z.record(z.string()).optional(),
    timeout: z.number().positive().optional(),
});
export const ClickInputSchema = z.object({
    target: SelectorSchema,
    button: z.enum(['left', 'right', 'middle']).optional(),
    clickCount: z.number().int().positive().optional(),
    delay: z.number().nonnegative().optional(),
    force: z.boolean().optional(),
    timeout: z.number().positive().optional(),
});
export const FillInputSchema = z.object({
    target: SelectorSchema,
    value: z.string(),
    force: z.boolean().optional(),
    timeout: z.number().positive().optional(),
});
export const TypeInputSchema = z.object({
    target: SelectorSchema,
    text: z.string(),
    delay: z.number().nonnegative().optional(),
    timeout: z.number().positive().optional(),
});
export const PressInputSchema = z.object({
    key: z.string(),
    delay: z.number().nonnegative().optional(),
});
export const SnapshotInputSchema = z.object({
    interactive: z.boolean().optional(),
    compact: z.boolean().optional(),
    depth: z.number().int().positive().optional(),
    selector: z.string().optional(),
});
export const ScreenshotInputSchema = z.object({
    path: z.string().optional(),
    fullPage: z.boolean().optional(),
    clip: z.object({
        x: z.number(),
        y: z.number(),
        width: z.number(),
        height: z.number(),
    }).optional(),
});
export const WaitInputSchema = z.object({
    selector: z.string().optional(),
    timeout: z.number().positive().optional(),
    text: z.string().optional(),
    url: z.string().optional(),
    load: z.enum(['load', 'domcontentloaded', 'networkidle']).optional(),
    fn: z.string().optional(), // JavaScript condition
});
export const EvalInputSchema = z.object({
    script: z.string(),
    args: z.array(z.unknown()).optional(),
});
export const GetInputSchema = z.object({
    type: z.enum(['text', 'html', 'value', 'attr', 'title', 'url', 'count', 'box']),
    target: SelectorSchema.optional(),
    attribute: z.string().optional(), // For 'attr' type
});
export const SetViewportInputSchema = z.object({
    width: z.number().int().positive(),
    height: z.number().int().positive(),
});
export const SetDeviceInputSchema = z.object({
    device: z.string(),
});
export const NetworkRouteInputSchema = z.object({
    urlPattern: z.string(),
    abort: z.boolean().optional(),
    body: z.union([z.string(), z.object({})]).optional(),
    status: z.number().int().optional(),
    headers: z.record(z.string()).optional(),
});
//# sourceMappingURL=types.js.map