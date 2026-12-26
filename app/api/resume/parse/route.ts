
import { NextResponse } from "next/server";
import { rejectIfSignedOut } from "@/lib/auth/server";
import { extractText } from "unpdf";
import mammoth from "mammoth";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_TEXT_LENGTH = 100_000;

export async function POST(request: Request) {
  const signedOut = await rejectIfSignedOut();
  if (signedOut) return signedOut;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    // Validate uploaded file
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a resume file." },
        { status: 400 }
      );
    }

    // Check file size
    if (file.size === 0) {
      return NextResponse.json(
        { error: "The uploaded file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size must be less than 5 MB." },
        { status: 413 }
      );
    }

    // Check file extension
    const extension = file.name.toLowerCase().split(".").pop();

    if (extension !== "pdf" && extension !== "docx") {
      return NextResponse.json(
        { error: "Only PDF and DOCX files are supported." },
        { status: 415 }
      );
    }

    // Read file bytes
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    let extractedText = "";
    let pageCount: number | null = null;

    // PDF PROCESSING
    if (extension === "pdf") {
      const header = new TextDecoder().decode(bytes.slice(0, 1024));

      if (!header.includes("%PDF-")) {
        return NextResponse.json(
          { error: "This does not appear to be a valid PDF file." },
          { status: 400 }
        );
      }

      const result = await extractText(bytes, {
        mergePages: true,
      });

      extractedText = result.text;

      pageCount = result.totalPages;
    }

    // DOCX PROCESSING
    if (extension === "docx") {
      const isZipFile =
        bytes[0] === 0x50 &&
        bytes[1] === 0x4b &&
        bytes[2] === 0x03 &&
        bytes[3] === 0x04;

      if (!isZipFile) {
        return NextResponse.json(
          { error: "This does not appear to be a valid DOCX file." },
          { status: 400 }
        );
      }

      const result = await mammoth.extractRawText({
        buffer: Buffer.from(bytes),
      });

      extractedText = result.value;
    }

    // Clean extracted text
    extractedText = extractedText
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (!extractedText) {
      return NextResponse.json(
        {
          error:
            "No readable text was found. This might be a scanned document.",
        },
        { status: 422 }
      );
    }

    // Prevent excessively large responses
    const isTruncated = extractedText.length > MAX_TEXT_LENGTH;

    const finalText = extractedText.slice(0, MAX_TEXT_LENGTH);

    return NextResponse.json({
      success: true,
      message: "Resume text extracted successfully.",
      fileName: file.name,
      fileSize: file.size,
      fileType: extension,
      pageCount,
      characterCount: finalText.length,
      isTruncated,
      extractedText: finalText,
    });

  } catch (error) {
    console.error("Resume parsing error:", error);

    return NextResponse.json(
      {
        error:
          "Unable to process this document. Please check that it is a valid, unprotected PDF or DOCX file.",
      },
      { status: 500 }
    );
  }
}
