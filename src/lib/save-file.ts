export async function openDirectory(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const dirHandle = await showDirectoryPicker({
      mode: 'readwrite'
    });
    return dirHandle;
  } catch {
    return null;
  }
}

export async function savefile(dir: FileSystemDirectoryHandle, filename: string, data: string | Blob): Promise<void> {
  const fileHandle = await dir.getFileHandle(filename, { create: true });
  const stream = await fileHandle.createWritable();
  try {
    await stream.write(data);
  } catch (e) {
    console.error(`safe failed: ${filename}`);
    throw e;
  } finally {
    await stream.close();
  }
}
