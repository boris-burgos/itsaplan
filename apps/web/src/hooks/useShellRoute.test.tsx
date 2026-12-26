import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  PathnameContext,
  PathParamsContext,
} from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { useShellRoute, type ShellRoute } from './useShellRoute';

function routeAt(pathname: string, params: Record<string, string>): ShellRoute {
  let route!: ShellRoute;
  function Probe() {
    route = useShellRoute();
    return null;
  }
  renderToStaticMarkup(
    <PathnameContext.Provider value={pathname}>
      <PathParamsContext.Provider value={params}>
        <Probe />
      </PathParamsContext.Provider>
    </PathnameContext.Provider>,
  );
  return route;
}

describe('useShellRoute', () => {
  it('names the project of a project page', () => {
    const route = routeAt('/acme/ops/MKT/view/3', { teamRef: 'ops', projectKey: 'MKT' });

    assert.equal(route.projectKey, 'ops.MKT');
    assert.equal(route.activeViewId, 3);
  });

  it('names the project of an issue page', () => {
    const route = routeAt('/acme/ops/issue/MKT-42', { teamRef: 'ops', identifier: 'MKT-42' });

    assert.equal(route.projectKey, 'ops.MKT');
    assert.equal(route.routeIssueSeq, 42);
  });

  it('names no project on a legacy issue path', () => {
    const route = routeAt('/ops/issue/MKT-42', { teamRef: 'issue', projectKey: 'MKT-42' });

    assert.equal(route.projectKey, null);
  });

  it('names no project on a legacy project path', () => {
    const route = routeAt('/ops/MKT/view/3', { teamRef: 'MKT', projectKey: 'view' });

    assert.equal(route.projectKey, null);
  });
});
