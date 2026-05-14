/**
 * @claude-flow/browser - Agent Browser Adapter
 * Wraps agent-browser CLI for programmatic access
 */
import { execFileSync } from 'child_process';
export class AgentBrowserAdapter {
    session;
    timeout;
    headless;
    executablePath;
    proxy;
    viewport;
    debug;
    constructor(options = {}) {
        this.session = options.session || 'default';
        this.timeout = options.timeout || 30000;
        this.headless = options.headless !== false;
        this.executablePath = options.executablePath;
        this.proxy = options.proxy;
        this.viewport = options.viewport;
        this.debug = options.debug || false;
    }
    // ===========================================================================
    // Core Command Execution
    // ===========================================================================
    async exec(args, jsonOutput = true) {
        const startTime = Date.now();
        const fullArgs = [
            '--session', this.session,
            ...(this.timeout ? ['--timeout', String(this.timeout)] : []),
            ...(!this.headless ? ['--headed'] : []),
            ...(this.executablePath ? ['--executable-path', this.executablePath] : []),
            ...(this.proxy ? ['--proxy-server', this.proxy] : []),
            ...(jsonOutput ? ['--json'] : []),
            ...args,
        ];
        if (this.debug) {
            console.log(`[agent-browser] ${fullArgs.join(' ')}`);
        }
        return new Promise((resolve) => {
            try {
                const result = execFileSync('agent-browser', fullArgs, {
                    encoding: 'utf-8',
                    timeout: this.timeout + 5000,
                    stdio: ['pipe', 'pipe', 'pipe'],
                });
                const duration = Date.now() - startTime;
                if (jsonOutput) {
                    try {
                        const parsed = JSON.parse(result);
                        resolve({
                            success: parsed.success !== false,
                            data: (parsed.data || parsed),
                            duration,
                        });
                    }
                    catch {
                        resolve({ success: true, data: result.trim(), duration });
                    }
                }
                else {
                    resolve({ success: true, data: result.trim(), duration });
                }
            }
            catch (error) {
                const duration = Date.now() - startTime;
                const message = error instanceof Error ? error.message : String(error);
                resolve({ success: false, error: message, duration });
            }
        });
    }
    // ===========================================================================
    // Navigation Commands
    // ===========================================================================
    async open(input) {
        const args = ['open', input.url];
        if (input.waitUntil)
            args.push('--wait', input.waitUntil);
        if (input.headers)
            args.push('--headers', JSON.stringify(input.headers));
        return this.exec(args);
    }
    async back() {
        return this.exec(['back']);
    }
    async forward() {
        return this.exec(['forward']);
    }
    async reload() {
        return this.exec(['reload']);
    }
    async close() {
        return this.exec(['close']);
    }
    // ===========================================================================
    // Interaction Commands
    // ===========================================================================
    async click(input) {
        const args = ['click', input.target];
        if (input.button)
            args.push('--button', input.button);
        if (input.clickCount)
            args.push('--click-count', String(input.clickCount));
        if (input.force)
            args.push('--force');
        return this.exec(args);
    }
    async dblclick(target) {
        return this.exec(['dblclick', target]);
    }
    async fill(input) {
        return this.exec(['fill', input.target, input.value]);
    }
    async type(input) {
        const args = ['type', input.target, input.text];
        if (input.delay)
            args.push('--delay', String(input.delay));
        return this.exec(args);
    }
    async press(key, delay) {
        const args = ['press', key];
        if (delay)
            args.push('--delay', String(delay));
        return this.exec(args);
    }
    async hover(target) {
        return this.exec(['hover', target]);
    }
    async focus(target) {
        return this.exec(['focus', target]);
    }
    async select(target, value) {
        return this.exec(['select', target, value]);
    }
    async check(target) {
        return this.exec(['check', target]);
    }
    async uncheck(target) {
        return this.exec(['uncheck', target]);
    }
    async scroll(direction, pixels) {
        const args = ['scroll', direction];
        if (pixels)
            args.push(String(pixels));
        return this.exec(args);
    }
    async scrollIntoView(target) {
        return this.exec(['scrollintoview', target]);
    }
    async drag(source, target) {
        return this.exec(['drag', source, target]);
    }
    async upload(target, files) {
        return this.exec(['upload', target, ...files]);
    }
    // ===========================================================================
    // Information Retrieval
    // ===========================================================================
    async get(input) {
        const args = ['get', input.type];
        if (input.target)
            args.push(input.target);
        if (input.attribute && input.type === 'attr')
            args.push(input.attribute);
        return this.exec(args);
    }
    async getText(target) {
        return this.exec(['get', 'text', target]);
    }
    async getHtml(target) {
        return this.exec(['get', 'html', target]);
    }
    async getValue(target) {
        return this.exec(['get', 'value', target]);
    }
    async getAttr(target, attribute) {
        return this.exec(['get', 'attr', target, attribute]);
    }
    async getTitle() {
        return this.exec(['get', 'title']);
    }
    async getUrl() {
        return this.exec(['get', 'url']);
    }
    async getCount(selector) {
        return this.exec(['get', 'count', selector]);
    }
    async getBox(target) {
        return this.exec(['get', 'box', target]);
    }
    // ===========================================================================
    // State Checks
    // ===========================================================================
    async isVisible(target) {
        return this.exec(['is', 'visible', target]);
    }
    async isEnabled(target) {
        return this.exec(['is', 'enabled', target]);
    }
    async isChecked(target) {
        return this.exec(['is', 'checked', target]);
    }
    // ===========================================================================
    // Snapshot & Screenshot
    // ===========================================================================
    async snapshot(options = {}) {
        const args = ['snapshot'];
        if (options.interactive)
            args.push('-i');
        if (options.compact)
            args.push('-c');
        if (options.depth)
            args.push('-d', String(options.depth));
        if (options.selector)
            args.push('-s', options.selector);
        return this.exec(args);
    }
    async screenshot(input = {}) {
        const args = ['screenshot'];
        if (input.path)
            args.push(input.path);
        if (input.fullPage)
            args.push('--full');
        return this.exec(args);
    }
    async pdf(path) {
        return this.exec(['pdf', path]);
    }
    // ===========================================================================
    // Wait Commands
    // ===========================================================================
    async wait(input) {
        if (input.selector) {
            return this.exec(['wait', input.selector]);
        }
        if (typeof input.timeout === 'number' && !input.text && !input.url && !input.load && !input.fn) {
            return this.exec(['wait', String(input.timeout)]);
        }
        const args = ['wait'];
        if (input.text)
            args.push('--text', input.text);
        if (input.url)
            args.push('--url', input.url);
        if (input.load)
            args.push('--load', input.load);
        if (input.fn)
            args.push('--fn', input.fn);
        return this.exec(args);
    }
    async waitForSelector(selector, timeout) {
        const args = ['wait', selector];
        if (timeout)
            args.push('--timeout', String(timeout));
        return this.exec(args);
    }
    async waitForText(text) {
        return this.exec(['wait', '--text', text]);
    }
    async waitForUrl(pattern) {
        return this.exec(['wait', '--url', pattern]);
    }
    async waitForLoad(state) {
        return this.exec(['wait', '--load', state]);
    }
    async waitForFunction(fn) {
        return this.exec(['wait', '--fn', fn]);
    }
    // ===========================================================================
    // JavaScript Execution
    // ===========================================================================
    async eval(input) {
        return this.exec(['eval', input.script]);
    }
    // ===========================================================================
    // Mouse Control
    // ===========================================================================
    async mouseMove(x, y) {
        return this.exec(['mouse', 'move', String(x), String(y)]);
    }
    async mouseDown(button = 'left') {
        return this.exec(['mouse', 'down', button]);
    }
    async mouseUp(button = 'left') {
        return this.exec(['mouse', 'up', button]);
    }
    async mouseWheel(deltaY, deltaX = 0) {
        return this.exec(['mouse', 'wheel', String(deltaY), String(deltaX)]);
    }
    // ===========================================================================
    // Browser Settings
    // ===========================================================================
    async setViewport(width, height) {
        return this.exec(['set', 'viewport', String(width), String(height)]);
    }
    async setDevice(device) {
        return this.exec(['set', 'device', device]);
    }
    async setGeolocation(lat, lng) {
        return this.exec(['set', 'geo', String(lat), String(lng)]);
    }
    async setOffline(enabled) {
        return this.exec(['set', 'offline', enabled ? 'on' : 'off']);
    }
    async setHeaders(headers) {
        return this.exec(['set', 'headers', JSON.stringify(headers)]);
    }
    async setCredentials(username, password) {
        return this.exec(['set', 'credentials', username, password]);
    }
    async setMedia(scheme) {
        return this.exec(['set', 'media', scheme]);
    }
    // ===========================================================================
    // Cookies & Storage
    // ===========================================================================
    async getCookies() {
        return this.exec(['cookies']);
    }
    async setCookie(name, value) {
        return this.exec(['cookies', 'set', name, value]);
    }
    async clearCookies() {
        return this.exec(['cookies', 'clear']);
    }
    async getLocalStorage(key) {
        const args = ['storage', 'local'];
        if (key)
            args.push(key);
        return this.exec(args);
    }
    async setLocalStorage(key, value) {
        return this.exec(['storage', 'local', 'set', key, value]);
    }
    async clearLocalStorage() {
        return this.exec(['storage', 'local', 'clear']);
    }
    async getSessionStorage(key) {
        const args = ['storage', 'session'];
        if (key)
            args.push(key);
        return this.exec(args);
    }
    async setSessionStorage(key, value) {
        return this.exec(['storage', 'session', 'set', key, value]);
    }
    async clearSessionStorage() {
        return this.exec(['storage', 'session', 'clear']);
    }
    // ===========================================================================
    // Network
    // ===========================================================================
    async networkRoute(input) {
        const args = ['network', 'route', input.urlPattern];
        if (input.abort)
            args.push('--abort');
        if (input.body)
            args.push('--body', typeof input.body === 'string' ? input.body : JSON.stringify(input.body));
        if (input.status)
            args.push('--status', String(input.status));
        if (input.headers)
            args.push('--headers', JSON.stringify(input.headers));
        return this.exec(args);
    }
    async networkUnroute(urlPattern) {
        const args = ['network', 'unroute'];
        if (urlPattern)
            args.push(urlPattern);
        return this.exec(args);
    }
    async networkRequests(filter) {
        const args = ['network', 'requests'];
        if (filter)
            args.push('--filter', filter);
        return this.exec(args);
    }
    // ===========================================================================
    // Tabs & Windows
    // ===========================================================================
    async listTabs() {
        return this.exec(['tab']);
    }
    async newTab(url) {
        const args = ['tab', 'new'];
        if (url)
            args.push(url);
        return this.exec(args);
    }
    async switchTab(index) {
        return this.exec(['tab', String(index)]);
    }
    async closeTab(index) {
        const args = ['tab', 'close'];
        if (index !== undefined)
            args.push(String(index));
        return this.exec(args);
    }
    async newWindow() {
        return this.exec(['window', 'new']);
    }
    // ===========================================================================
    // Frames
    // ===========================================================================
    async switchFrame(selector) {
        return this.exec(['frame', selector]);
    }
    async switchToMainFrame() {
        return this.exec(['frame', 'main']);
    }
    // ===========================================================================
    // Dialogs
    // ===========================================================================
    async dialogAccept(text) {
        const args = ['dialog', 'accept'];
        if (text)
            args.push(text);
        return this.exec(args);
    }
    async dialogDismiss() {
        return this.exec(['dialog', 'dismiss']);
    }
    // ===========================================================================
    // Debug & Trace
    // ===========================================================================
    async traceStart(path) {
        const args = ['trace', 'start'];
        if (path)
            args.push(path);
        return this.exec(args);
    }
    async traceStop(path) {
        const args = ['trace', 'stop'];
        if (path)
            args.push(path);
        return this.exec(args);
    }
    async getConsole() {
        return this.exec(['console']);
    }
    async clearConsole() {
        return this.exec(['console', '--clear']);
    }
    async getErrors() {
        return this.exec(['errors']);
    }
    async clearErrors() {
        return this.exec(['errors', '--clear']);
    }
    async highlight(selector) {
        return this.exec(['highlight', selector]);
    }
    async saveState(path) {
        return this.exec(['state', 'save', path]);
    }
    async loadState(path) {
        return this.exec(['state', 'load', path]);
    }
    // ===========================================================================
    // Find Commands (Semantic Locators)
    // ===========================================================================
    async findByRole(role, action, options) {
        const args = ['find', 'role', role, action];
        if (options?.name)
            args.push('--name', options.name);
        if (options?.exact)
            args.push('--exact');
        return this.exec(args);
    }
    async findByText(text, action) {
        return this.exec(['find', 'text', text, action]);
    }
    async findByLabel(label, action, value) {
        const args = ['find', 'label', label, action];
        if (value)
            args.push(value);
        return this.exec(args);
    }
    async findByPlaceholder(placeholder, action, value) {
        const args = ['find', 'placeholder', placeholder, action];
        if (value)
            args.push(value);
        return this.exec(args);
    }
    async findByTestId(testId, action, value) {
        const args = ['find', 'testid', testId, action];
        if (value)
            args.push(value);
        return this.exec(args);
    }
    async findFirst(selector, action, value) {
        const args = ['find', 'first', selector, action];
        if (value)
            args.push(value);
        return this.exec(args);
    }
    async findLast(selector, action, value) {
        const args = ['find', 'last', selector, action];
        if (value)
            args.push(value);
        return this.exec(args);
    }
    async findNth(n, selector, action, value) {
        const args = ['find', 'nth', String(n), selector, action];
        if (value)
            args.push(value);
        return this.exec(args);
    }
    // ===========================================================================
    // Session Management
    // ===========================================================================
    async listSessions() {
        return this.exec(['session', 'list']);
    }
    async getCurrentSession() {
        return this.exec(['session']);
    }
    setSession(sessionId) {
        this.session = sessionId;
    }
    getSession() {
        return this.session;
    }
    // ===========================================================================
    // CDP Connection
    // ===========================================================================
    async connect(port) {
        return this.exec(['connect', String(port)]);
    }
    // ===========================================================================
    // Setup
    // ===========================================================================
    static async install(withDeps = false) {
        const args = ['install'];
        if (withDeps)
            args.push('--with-deps');
        return new Promise((resolve) => {
            try {
                const result = execFileSync('agent-browser', args, {
                    encoding: 'utf-8',
                    timeout: 300000, // 5 minutes for download
                });
                resolve({ success: true, data: result });
            }
            catch (error) {
                const message = error instanceof Error ? error.message : String(error);
                resolve({ success: false, error: message });
            }
        });
    }
}
export default AgentBrowserAdapter;
//# sourceMappingURL=agent-browser-adapter.js.map