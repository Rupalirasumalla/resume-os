
import { NextResponse } from "next/server";
import { rejectIfSignedOut } from "@/lib/auth/server";
import PDFDocument from "pdfkit";

type Resume = {
  fullName: string;
  targetRole: string;
  professionalSummary: string;
  contact: {
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    portfolio: string;
  };
  skills: {
    category: string;
    items: string[];
  }[];
  experience: {
    role: string;
    company: string;
    location: string;
    dates: string;
    bullets: string[];
  }[];
  projects: {
    name: string;
    technologies: string[];
    dates: string;
    bullets: string[];
  }[];
  education: {
    degree: string;
    institution: string;
    location: string;
    dates: string;
    details: string[];
  }[];
  certifications: string[];
  additionalSections: {
    title: string;
    items: string[];
  }[];
};

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string")
  );
}

function validObjectArray(
  value: unknown,
  stringFields: string[],
  arrayFields: string[]
): boolean {
  return (
    Array.isArray(value) &&
    value.every((item) => {
      if (!isRecord(item)) return false;

      const validStrings = stringFields.every(
        (field) => typeof item[field] === "string"
      );

      const validArrays = arrayFields.every(
        (field) => isStringArray(item[field])
      );

      return validStrings && validArrays;
    })
  );
}

function isValidResume(value: unknown): value is Resume {
  if (!isRecord(value)) return false;

  // Validate contact separately to preserve TypeScript narrowing.
  const contact = value.contact;

  if (!isRecord(contact)) return false;

  const contactFields = [
    "email",
    "phone",
    "location",
    "linkedin",
    "portfolio",
  ];

  const contactValid = contactFields.every(
    (field) => typeof contact[field] === "string"
  );

  const topLevelValid = [
    "fullName",
    "targetRole",
    "professionalSummary",
  ].every((field) => typeof value[field] === "string");

  return (
    contactValid &&
    topLevelValid &&
    validObjectArray(value.skills, ["category"], ["items"]) &&
    validObjectArray(
      value.experience,
      ["role", "company", "location", "dates"],
      ["bullets"]
    ) &&
    validObjectArray(
      value.projects,
      ["name", "dates"],
      ["technologies", "bullets"]
    ) &&
    validObjectArray(
      value.education,
      ["degree", "institution", "location", "dates"],
      ["details"]
    ) &&
    isStringArray(value.certifications) &&
    validObjectArray(
      value.additionalSections,
      ["title"],
      ["items"]
    )
  );
}

// Clean unsupported characters for PDFKit's built-in Helvetica font.
function pdfText(value: string): string {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/•/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "?")
    .trim();
}

function createPdf(resume: Resume): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: {
        top: 48,
        bottom: 48,
        left: 52,
        right: 52,
      },
      bufferPages: true,
      info: {
        Title: `${pdfText(resume.fullName)} - Tailored Resume`,
        Author: "Resume OS",
        Subject: "Job-specific tailored resume",
      },
    });

    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });

    doc.on("error", (error: Error) => {
      reject(error);
    });

    doc.on("end", () => {
      resolve(Buffer.concat(chunks));
    });

    const left = doc.page.margins.left;
    const right = doc.page.width - doc.page.margins.right;
    const width = right - left;

    // SECTION HEADING
    function heading(title: string) {
      doc.moveDown(0.8);

      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor("#481923")
        .text(pdfText(title.toUpperCase()), {
          width,
        });

      const lineY = doc.y + 5;

      doc
        .moveTo(left, lineY)
        .lineTo(right, lineY)
        .lineWidth(0.7)
        .strokeColor("#D8C9C0")
        .stroke();

      doc.moveDown(0.7);
    }

    // NORMAL PARAGRAPH
    function paragraph(text: string) {
      if (!text.trim()) return;

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#29211D")
        .text(pdfText(text), {
          width,
          lineGap: 3,
        });

      doc.moveDown(0.3);
    }

    // BULLET LIST
    function bullets(items: string[]) {
      for (const item of items) {
        if (!item.trim()) continue;

        doc
          .font("Helvetica")
          .fontSize(9)
          .fillColor("#39332E")
          .text(`- ${pdfText(item)}`, {
            width,
            indent: 12,
            lineGap: 3,
          });

        doc.moveDown(0.2);
      }
    }

    // DOCUMENT HEADER
    doc
      .font("Helvetica-Bold")
      .fontSize(23)
      .fillColor("#29211D")
      .text(pdfText(resume.fullName || "Your Resume"), {
        width,
      });

    if (resume.targetRole) {
      doc
        .moveDown(0.25)
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor("#481923")
        .text(pdfText(resume.targetRole), {
          width,
        });
    }

    const contact = resume.contact;

    const contactDetails = [
      contact.email,
      contact.phone,
      contact.location,
      contact.linkedin,
      contact.portfolio,
    ]
      .filter(Boolean)
      .map(pdfText);

    if (contactDetails.length > 0) {
      doc
        .moveDown(0.8)
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#625B54")
        .text(contactDetails.join(" | "), {
          width,
          lineGap: 3,
        });
    }

    doc
      .moveDown(1)
      .moveTo(left, doc.y)
      .lineTo(right, doc.y)
      .lineWidth(1.5)
      .strokeColor("#481923")
      .stroke();

    // PROFESSIONAL SUMMARY
    if (resume.professionalSummary.trim()) {
      heading("Professional Summary");
      paragraph(resume.professionalSummary);
    }

    // SKILLS
    if (resume.skills.length > 0) {
      heading("Technical Skills");

      for (const skill of resume.skills) {
        doc
          .font("Helvetica-Bold")
          .fontSize(9)
          .fillColor("#29211D")
          .text(pdfText(skill.category));

        paragraph(skill.items.join(" | "));
      }
    }

    // EXPERIENCE
    if (resume.experience.length > 0) {
      heading("Professional Experience");

      for (const item of resume.experience) {
        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .fillColor("#29211D")
          .text(pdfText(item.role));

        const companyDetails = [
          item.company,
          item.location,
          item.dates,
        ].filter(Boolean);

        doc
          .moveDown(0.2)
          .font("Helvetica")
          .fontSize(8)
          .fillColor("#481923")
          .text(pdfText(companyDetails.join(" | ")));

        doc.moveDown(0.4);
        bullets(item.bullets);
        doc.moveDown(0.5);
      }
    }

    // PROJECTS
    if (resume.projects.length > 0) {
      heading("Projects");

      for (const project of resume.projects) {
        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .fillColor("#29211D")
          .text(pdfText(project.name));

        const projectMeta = [
          project.technologies.join(", "),
          project.dates,
        ].filter(Boolean);

        if (projectMeta.length > 0) {
          doc
            .moveDown(0.2)
            .font("Helvetica")
            .fontSize(8)
            .fillColor("#481923")
            .text(pdfText(projectMeta.join(" | ")));
        }

        doc.moveDown(0.4);
        bullets(project.bullets);
        doc.moveDown(0.5);
      }
    }

    // EDUCATION
    if (resume.education.length > 0) {
      heading("Education");

      for (const item of resume.education) {
        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .fillColor("#29211D")
          .text(pdfText(item.degree));

        const educationMeta = [
          item.institution,
          item.location,
          item.dates,
        ].filter(Boolean);

        doc
          .moveDown(0.2)
          .font("Helvetica")
          .fontSize(8)
          .fillColor("#481923")
          .text(pdfText(educationMeta.join(" | ")));

        doc.moveDown(0.3);
        bullets(item.details);
      }
    }

    // CERTIFICATIONS
    if (resume.certifications.length > 0) {
      heading("Certifications");
      bullets(resume.certifications);
    }

    // ADDITIONAL SECTIONS
    for (const section of resume.additionalSections) {
      if (!section.items.length) continue;

      heading(section.title);
      bullets(section.items);
    }

    doc.end();
  });
}

// ==========================================
// API ROUTE
// ==========================================

export async function POST(request: Request) {
  const signedOut = await rejectIfSignedOut();
  if (signedOut) return signedOut;

  try {
    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (contentLength > 300_000) {
      return NextResponse.json(
        { error: "Resume data is too large." },
        { status: 413 }
      );
    }

    const body: unknown = await request.json();

    if (
      !isRecord(body) ||
      !isValidResume(body.tailoredResume)
    ) {
      return NextResponse.json(
        { error: "Invalid tailored resume data." },
        { status: 400 }
      );
    }

    const resume = body.tailoredResume;

    const pdf = await createPdf(resume);

    const safeName = pdfText(resume.fullName)
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "Resume";

    const filename = `${safeName}-Tailored-Resume.pdf`;

    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pdf.length),
        "Cache-Control": "no-store",
      },
    });

  } catch (error) {
    console.error("PDF GENERATION ERROR:", error);

    return NextResponse.json(
      {
        error: "Unable to generate your PDF. Please try again.",
      },
      { status: 500 }
    );
  }
}
