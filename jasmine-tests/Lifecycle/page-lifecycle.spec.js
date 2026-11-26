/*
 * Test overview:
 * - Adds a lifecycle panel and records initial page events
 * - Records visibility and page transition events
 */
function withLifecyclePage(assertions) {
    return new Promise(function (resolve, reject) {
        const frame = document.createElement('iframe');
        frame.style.display = 'none';

        frame.onload = function () {
            try {
                resolve(assertions(frame.contentWindow));
            } catch (error) {
                reject(error);
            } finally {
                frame.remove();
            }
        };
        frame.onerror = function () {
            frame.remove();
            reject(new Error('Unable to load the page lifecycle script.'));
        };
        frame.srcdoc = '<script src="../scripts/Lifecycle/page-lifecycle.js"><\/script>';
        document.body.appendChild(frame);
    });
}

describe('page lifecycle project', function () {
    it('adds a lifecycle panel and records initial page events', function () {
        return withLifecyclePage(function (page) {
            const heading = page.document.querySelector('section h1');
            const entries = Array.from(page.document.querySelectorAll('section ol li'))
                .map(function (item) {
                    return item.textContent;
                });

            expect(heading.textContent).toBe('JavaScript page lifecycle');
            expect(entries[0]).toMatch(/^Script evaluated: readyState is "/);
            expect(entries.some(function (entry) {
                return entry.indexOf('DOM ready: readyState is "') === 0;
            })).toBe(true);
            expect(entries).toContain('Page loaded');
        });
    });

    it('records visibility and page transition events', function () {
        return withLifecyclePage(function (page) {
            const visibilityEvent = new page.Event('visibilitychange');
            const pageShownEvent = new page.Event('pageshow');
            const pageHiddenEvent = new page.Event('pagehide');

            Object.defineProperty(pageShownEvent, 'persisted', { value: true });
            Object.defineProperty(pageHiddenEvent, 'persisted', { value: true });

            page.document.dispatchEvent(visibilityEvent);
            page.dispatchEvent(pageShownEvent);
            page.dispatchEvent(pageHiddenEvent);

            const entries = Array.from(page.document.querySelectorAll('section ol li'))
                .map(function (item) {
                    return item.textContent;
                });

            expect(entries.some(function (entry) {
                return entry.indexOf('Visibility changed: ') === 0;
            })).toBe(true);
            expect(entries).toContain(
                'Page shown: restored from the back-forward cache'
            );
            expect(entries).toContain(
                'Page hidden: saved in the back-forward cache'
            );
        });
    });
});
