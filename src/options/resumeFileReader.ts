import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export async function readResumeFile(file: File): Promise<string> {
  const extension = file.name.toLowerCase().split(".").pop();
  if (extension === "txt" || extension === "md") return file.text();
  const buffer = await file.arrayBuffer();
  if (extension === "docx") {
    const mammoth = (await import("mammoth")).default;
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value;
  }
  if (extension === "pdf") {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
    const document = await pdfjs.getDocument({ data: new Uint8Array(buffer), isEvalSupported: false }).promise;
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => "str" in item ? item.str : "").join(" "));
    }
    return pages.join("\n");
  }
  throw new Error("暂不支持此文件格式，请选择 PDF、DOCX、TXT 或 Markdown 文件。");
}
