import type * as Pdfjs from "pdfjs-dist";

export const PDFJS_ASSET_ROOT = "/pdf-assets/pdfjs/4.10.38";
export const PDFJS_DOCUMENT_OPTIONS = {
  standardFontDataUrl: `${PDFJS_ASSET_ROOT}/standard_fonts/`,
  cMapUrl: `${PDFJS_ASSET_ROOT}/cmaps/`,
  cMapPacked: true,
};

/** A versioned worker and its matching support files, served by Racira. */
export function configurePdfjs(pdfjs: typeof Pdfjs) {
  pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS_ASSET_ROOT}/pdf.worker.min.mjs`;
  return {
    getDocument(options: Parameters<typeof Pdfjs.getDocument>[0]) {
      // These engines supply object options, rather than URL inputs.
      return pdfjs.getDocument({ ...PDFJS_DOCUMENT_OPTIONS, ...(options as object) });
    },
    OPS: pdfjs.OPS,
    AnnotationMode: pdfjs.AnnotationMode,
  };
}
