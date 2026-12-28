import { PDFArray, PDFDict, PDFDocument, PDFInvalidObject, PDFName, PDFRef, PDFStream, type PDFObject } from "pdf-lib";

const metadataName = PDFName.of("Metadata");
const typeName = PDFName.of("Type");
const metadataKeys = new Set([
  metadataName,
  PDFName.of("PieceInfo"),
  PDFName.of("CreationDate"),
  PDFName.of("ModDate"),
  PDFName.of("LastModified"),
]);

export async function removePdfMetadata(bytes: Uint8Array): Promise<Uint8Array> {
  const document = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
  const { context } = document;
  const infoRef = context.trailerInfo.Info;
  delete context.trailerInfo.Info;
  delete context.trailerInfo.ID;

  const reachable = new Set<PDFObject>();
  const pending: PDFObject[] = [document.catalog];
  if (context.trailerInfo.Root) pending.push(context.trailerInfo.Root);

  function isMetadata(object: PDFObject): boolean {
    if (object === infoRef) return true;
    const resolved = object instanceof PDFRef ? context.lookup(object) : object;
    return resolved instanceof PDFStream && resolved.dict.lookup(typeName) === metadataName;
  }

  while (pending.length > 0) {
    const object = pending.pop()!;
    if (reachable.has(object)) continue;
    reachable.add(object);

    if (object instanceof PDFRef) {
      const target = context.lookup(object);
      if (target) pending.push(target);
    } else if (object instanceof PDFStream) {
      pending.push(object.dict);
    } else if (object instanceof PDFDict) {
      for (const [key, value] of object.entries()) {
        if (metadataKeys.has(key) || isMetadata(value)) object.delete(key);
        else pending.push(value);
      }
    } else if (object instanceof PDFArray) {
      for (let index = object.size() - 1; index >= 0; index--) {
        const value = object.get(index);
        if (isMetadata(value)) object.remove(index);
        else pending.push(value);
      }
    } else if (object instanceof PDFInvalidObject) {
      throw new Error("The PDF contains an invalid object and its metadata could not be safely removed.");
    }
  }

  // The writer serializes all registered objects, including unreachable streams and old metadata.
  for (const [ref] of context.enumerateIndirectObjects()) {
    if (!reachable.has(ref)) context.delete(ref);
  }

  return document.save({ updateFieldAppearances: false, addDefaultPage: false });
}
