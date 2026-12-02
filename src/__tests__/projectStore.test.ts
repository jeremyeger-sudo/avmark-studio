import { beforeEach, describe, expect, it } from 'vitest';
import { generateNextDeviceId, useProjectStore } from '../store/useProjectStore';
import { parseProjectFile, serializeProject } from '../utils/projectFile';

describe('useProjectStore & projectFile', () => {
  beforeEach(() => {
    useProjectStore.setState({
      projectName: 'Test Project',
      pdfBytes: new Uint8Array([37, 80, 68, 70]), // %PDF
      pageCount: 2,
      currentPage: 0,
      items: [],
      pageScales: {},
      past: [],
      future: [],
      selectedId: null,
    });
  });

  it('auto-increments device IDs and supports undo/redo', () => {
    const store = useProjectStore.getState();
    const s1 = store.placeSymbolAt('av-display', 100, 100, 0);
    const s2 = useProjectStore.getState().placeSymbolAt('av-display', 200, 100, 0);

    expect(s1?.deviceId).toBe('DISP-01');
    expect(s2?.deviceId).toBe('DISP-02');
    expect(useProjectStore.getState().items).toHaveLength(2);

    useProjectStore.getState().undo();
    expect(useProjectStore.getState().items).toHaveLength(1);

    useProjectStore.getState().redo();
    expect(useProjectStore.getState().items).toHaveLength(2);
  });

  it('computes next device ID skipping gaps cleanly', () => {
    const next = generateNextDeviceId(
      [
        {
          id: '1',
          type: 'symbol',
          pageIndex: 0,
          symbolId: 'av-ceiling-spk',
          x: 0,
          y: 0,
          width: 34,
          height: 34,
          rotation: 0,
          color: '#34d399',
          deviceId: 'SPK-04',
          label: 'Speaker',
          manufacturer: '',
          model: '',
          mountHeight: '',
          notes: '',
        },
      ],
      'SPK'
    );
    expect(next).toBe('SPK-05');
  });

  it('round-trips .avmark.json project files', () => {
    useProjectStore.getState().placeSymbolAt('av-rack', 50, 60, 1);
    const state = useProjectStore.getState();
    const json = serializeProject(
      state.projectName,
      state.pdfBytes!,
      state.customSymbols,
      state.items,
      state.pageScales
    );
    const { project, pdfBytes } = parseProjectFile(json);
    expect(project.name).toBe('Test Project');
    expect(project.items).toHaveLength(1);
    expect(Array.from(pdfBytes)).toEqual([37, 80, 68, 70]);
  });
});
