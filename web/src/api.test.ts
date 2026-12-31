import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllGlobals());

it('导入无主页插件时省略链接，更新仍可显式清空主页', async () => {
  vi.stubGlobal('localStorage', { getItem: () => null });
  const bodies: unknown[] = [];
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    bodies.push(JSON.parse(String(init.body)));
    return Response.json({});
  });
  const { api } = await import('./api');
  const plugin = {
    id: 'trim-test', name: '去空白', author: '测试', version: '1.0.0',
    description: '删除首尾空白', code: 'function process(input) { return input.trim(); }',
  };
  await api.createPlugin({ ...plugin, github_url: null });
  await api.updatePlugin(plugin.id, { github_url: null });
  expect(bodies).toEqual([plugin, { github_url: null }]);
});
