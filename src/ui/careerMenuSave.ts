import {
  flushCloudSave,
  flushLocalSaveDb,
  LOCAL_STORAGE_MAX_BYTES,
  queueCloudSave,
  queueLocalSaveDb,
  saveCloudNow,
  saveLocalNow,
  writeSaveTextResult,
} from '../state';

export type CareerMenuSaveResult = 'device' | 'cloud' | 'failed';

const CONFIRMATION_TIMEOUT_MS = 12_000;

/** A durable device or cloud copy is enough to return to the title screen. */
export async function saveCareerFromMenu(
  text: string | null,
  onMirror: (saved: boolean) => void,
): Promise<CareerMenuSaveResult> {
  if (!text) return 'failed';
  const mirrored = text.length <= LOCAL_STORAGE_MAX_BYTES && writeSaveTextResult(text) === 'saved';
  onMirror(mirrored);
  if (mirrored) {
    queueLocalSaveDb(text);
    queueCloudSave(text);
    flushLocalSaveDb();
    flushCloudSave();
    return 'device';
  }

  const saved = Promise.any([
    saveLocalNow(text).then((result) => {
      if (result !== 'saved') throw new Error(result);
      return 'device' as const;
    }),
    saveCloudNow(text).then((result) => {
      if (result !== 'saved') throw new Error(result);
      return 'cloud' as const;
    }),
  ]).catch(() => 'failed' as const);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<'failed'>((resolve) => {
    timer = setTimeout(() => resolve('failed'), CONFIRMATION_TIMEOUT_MS);
  });
  try {
    return await Promise.race([saved, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
