import { describe, expect, it, vi } from 'vitest';
import { fetchExampleList, LOCAL_EXAMPLE_ITEMS, submitExampleForm } from '@/src/api/examples/index.ts';
import { http } from '@/src/http/index.ts';
import { useAppStore, useFontStore } from '@/src/store/index.ts';

describe('t5 模板示例能力验证', () => {
  it('本地示例数据集结构完整且包含核心架构条目', () => {
    expect(LOCAL_EXAMPLE_ITEMS.length).toBeGreaterThanOrEqual(3);
    expect(LOCAL_EXAMPLE_ITEMS[0].id).toBe('vapor-ts-01');
  });

  it('vapor Pinia Store 状态读写与持久化正常', () => {
    const appStore = useAppStore();
    expect(appStore.state.mode).toBe('vapor');

    const fontStore = useFontStore();
    fontStore.setFontScale(1.15);
    expect(fontStore.state.fontScale).toBe(1.15);
    fontStore.resetFontScale();
    expect(fontStore.state.fontScale).toBe(1);
  });

  it('示例 API 封装正确委托给统一 http 实例', async () => {
    const getSpy = vi.spyOn(http, 'get').mockResolvedValue(LOCAL_EXAMPLE_ITEMS);
    const list = await fetchExampleList();
    expect(getSpy).toHaveBeenCalledWith('/template/examples/list');
    expect(list).toEqual(LOCAL_EXAMPLE_ITEMS);
    getSpy.mockRestore();

    const postSpy = vi.spyOn(http, 'post').mockResolvedValue({
      accepted: true,
      submittedAt: '2026-12-01',
      echoTitle: '测试标题'
    });
    const res = await submitExampleForm({
      title: '测试标题',
      contact: '13800000000',
      remark: '备注'
    });
    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(res.accepted).toBe(true);
    postSpy.mockRestore();
  });
});
