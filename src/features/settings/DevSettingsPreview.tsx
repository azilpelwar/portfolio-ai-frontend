/**
 * DEV-only settings shell without Clerk. Used for memory screenshots (`/dev/settings`).
 * Production builds do not import this module.
 */
import { useMemo } from 'react';
import { BrowserRouter, useSearchParams } from 'react-router-dom';
import { PageShell } from '@/design/PageShell';
import { MemoriesSection } from '@/features/settings/MemoriesSection';
import {
  createMemoryMockFetch,
  type MemoryMockMode,
} from '@/features/settings/memoryMock';

function modeFromParam(value: string | null): MemoryMockMode {
  if (value === 'empty' || value === 'error') {
    return value;
  }
  return 'list';
}

function PreviewBody() {
  const [searchParams] = useSearchParams();
  const mock = searchParams.get('mockMemories');
  const transport = useMemo(() => {
    if (mock === null) {
      return {};
    }
    return {
      fetchImpl: createMemoryMockFetch(modeFromParam(mock)),
      getToken: async () => 'dev-mock-token',
    };
  }, [mock]);

  return (
    <PageShell
      title="Settings"
      description="Manage your account preferences and settings"
    >
      <div className="max-w-3xl mx-auto">
        <MemoriesSection transport={transport} />
      </div>
    </PageShell>
  );
}

export function DevSettingsPreview() {
  return (
    <BrowserRouter>
      <PreviewBody />
    </BrowserRouter>
  );
}
