/*
 * Test overview:
 * - Follows valid transitions through the object lifecycle
 * - Rejects transitions that are not valid for the current state
 */
describe('object lifecycle project', function () {
    it('follows valid transitions through the object lifecycle', function () {
        const lifecycle = new ObjectLifecycle('Worker');

        expect(lifecycle.state).toBe('created');

        lifecycle.initialize();
        expect(lifecycle.state).toBe('initialized');

        lifecycle.start();
        expect(lifecycle.state).toBe('running');

        lifecycle.stop();
        expect(lifecycle.state).toBe('stopped');

        lifecycle.start();
        lifecycle.stop();
        lifecycle.destroy();
        expect(lifecycle.state).toBe('destroyed');
    });

    it('rejects transitions that are not valid for the current state', function () {
        const lifecycle = new ObjectLifecycle('Worker');

        expect(function () {
            lifecycle.start();
        }).toThrowError('Cannot move "Worker" from "created" to "running".');
        expect(lifecycle.state).toBe('created');

        lifecycle.initialize();
        lifecycle.start();

        expect(function () {
            lifecycle.destroy();
        }).toThrowError('Cannot move "Worker" from "running" to "destroyed".');
        expect(lifecycle.state).toBe('running');
    });
});
