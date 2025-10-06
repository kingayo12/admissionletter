import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
  ImageRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";
import { Student } from "../hooks/useStudents";
import { SchoolSettings } from "../hooks/useSchoolSettings";

export const generateAdmissionLetterWord = async (
  student: Student,
  settings: SchoolSettings | null,
  templateId: string,
) => {
  const schoolName = settings?.school_name || "BLUE HORIZON SCHOOLS";
  const schoolAddress = settings?.school_address || "School Address";
  const contactEmail = settings?.contact_email || "contact@school.edu";
  const contactPhone = settings?.contact_phone || "+1 234 567 8900";
  const logoUrl = settings?.school_logo || "";

  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isSecondary = templateId === "SSS" || templateId === "JSS";
  const signerName = isSecondary
    ? settings?.secondary_signatory_name || "MR. DAVID OLAJIDE"
    : settings?.primary_signatory_name || "MR. A. OKOH";

  const signerTitle = isSecondary ? "Principal" : "Head Teacher";
  const signatureUrl = isSecondary
    ? settings?.secondary_signature_url
    : settings?.primary_signature_url;

  let refNumber = "";
  let greetingTitle = "";
  let requiredDocs: string[] = [];

  switch (templateId) {
    case "CRECHE":
      refNumber = "BHS/KD/ACD/0009/CR";
      greetingTitle = "OFFER OF PROVISIONAL ADMISSION (Creche)";
      requiredDocs = [
        "The last result of the previous class (if applicable).",
        "Birth Certificate.",
      ];
      break;
    case "NURSERY":
      refNumber = "BHS/KD/ACD/0009/NUR";
      greetingTitle = "OFFER OF PROVISIONAL ADMISSION (Nursery)";
      requiredDocs = ["The last result of the previous class.", "Photocopy of Birth Certificate."];
      break;
    case "PRIMARY":
      refNumber = "BHS/KD/ACD/0009/PR";
      greetingTitle = "OFFER OF PROVISIONAL ADMISSION (Primary)";
      requiredDocs = ["The last result of the previous class.", "Copy of Birth Certificate."];
      break;
    case "JSS":
      refNumber = "BHS/KD/ACD/0009/JSS";
      greetingTitle = "OFFER OF PROVISIONAL ADMISSION (Junior Secondary)";
      requiredDocs = ["Primary School Certificate / Last School Result.", "Birth Certificate."];
      break;
    case "SSS":
      refNumber = "BHS/KD/ACD/0009/SS";
      greetingTitle = "OFFER OF PROVISIONAL ADMISSION (Senior Secondary)";
      requiredDocs = ["Last School Result.", "Copy of Birth Certificate."];
      break;
    default:
      refNumber = "GENERIC/REF/0001";
      greetingTitle = "OFFER OF PROVISIONAL ADMISSION";
      requiredDocs = ["Generic document list placeholder."];
  }

  // --- Safe Logo Loading ---
  let logoImage: ImageRun | null = null;
  if (logoUrl) {
    try {
      const res = await fetch(logoUrl);
      if (res.ok) {
        const blob = await res.blob();
        if (blob.size > 0) {
          const buffer = await blob.arrayBuffer();
          logoImage = new ImageRun({
            data: buffer,
            transformation: { width: 100, height: 100 },
          });
        }
      }
    } catch (err) {
      console.warn("Logo load failed:", err);
    }
  }

  // --- Safe Signature Loading ---
  let signatureImage: ImageRun | null = null;
  if (signatureUrl) {
    try {
      const res = await fetch(signatureUrl);
      if (res.ok) {
        const blob = await res.blob();
        if (blob.size > 0) {
          const buffer = await blob.arrayBuffer();
          signatureImage = new ImageRun({
            data: buffer,
            transformation: { width: 130, height: 60 },
          });
        }
      }
    } catch (err) {
      console.warn("Signature load failed:", err);
    }
  }

  // --- Letter Body ---
  const content: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: refNumber })],
      spacing: { after: 200 },
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: "fixed",
      borders: {
        top: { style: "NONE" },
        bottom: { style: "NONE" },
        left: { style: "NONE" },
        right: { style: "NONE" },
        insideHorizontal: { style: "NONE" },
        insideVertical: { style: "NONE" },
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              borders: { top: "NONE", bottom: "NONE", left: "NONE", right: "NONE" },
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  text: "Kaduna",
                  alignment: AlignmentType.LEFT,
                }),
              ],
              margins: { left: 100, right: 100 },
            }),
            new TableCell({
              borders: { top: "NONE", bottom: "NONE", left: "NONE", right: "NONE" },
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  text: `Date: ${date}`,
                  alignment: AlignmentType.RIGHT,
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    // add some spacing after the table
    new Paragraph({
      text: "",
      spacing: { after: 50 },
    }),

    new Paragraph({
      children: [
        new TextRun({ text: "Dear" }),
        new TextRun({ text: ` ${student.parent_guardian_name}`, bold: true }),
      ],
      spacing: { after: 300 },
    }),

    new Paragraph({
      children: [new TextRun({ text: greetingTitle, bold: true })],
      alignment: AlignmentType.LEFT,
      spacing: { after: 300 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "With reference to the outcome of the entrance examination your ward sat for, we are pleased to inform you that your ward, ",
        }),
        new TextRun({
          text: student.student_name
            .toLowerCase()
            .split(" ")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" "),
          bold: true,
        }),
        new TextRun({
          text: `, has been offered a provisional admission into `,
        }),
        new TextRun({
          text: student.class.toUpperCase(),
          bold: true,
        }),
        new TextRun({
          text: ` at ${schoolName}.`,
        }),
      ],
      spacing: { after: 200 },
    }),

    new Paragraph({
      children: [
        new TextRun({
          text: `We believe that ${schoolName} is the ideal place for your ward to grow and develop, and we are confident that our school’s values and mission align with your goals for your child's education. Please confirm your acceptance of this offer by signing the attached form upon receiving this letter.`,
        }),
      ],
      spacing: { after: 300 },
    }),

    new Paragraph({
      children: [
        new TextRun({
          text: "You are also requested to present the following documents at the time of registration and fees payment:",
          bold: true,
        }),
      ],
      spacing: { after: 100 },
    }),
    ...requiredDocs.map(
      (doc) =>
        new Paragraph({
          children: [new TextRun({ text: doc })],
          bullet: { level: 0 },
          spacing: { after: 100 },
        }),
    ),
    new Paragraph({
      text: `Attached is a document that has all the necessary details of fees and other requirements to complete your enrolment process. Thank you for your interest in our school and we hope to see you soon. Congratulations once again as we welcome you to the ${schoolName} Family.`,
      spacing: { after: 400 },
    }),
    new Paragraph({ text: "Best regards,", spacing: { after: 200 } }),
  ];

  // --- Signature Section ---
  const signatureBlock: Paragraph[] = [
    ...(signatureImage
      ? [
          new Paragraph({
            children: [signatureImage],
            alignment: AlignmentType.LEFT,
            spacing: { after: 100 },
          }),
        ]
      : []),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      children: [
        new TextRun({
          text: signerName,
          bold: true,
          break: 1, // starts a new line before this if needed
        }),
        new TextRun({
          text: signerTitle,
          break: 1, // 👈 ensures it goes to the next line
        }),
      ],
    }),
  ];

  // --- Build Document ---
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Century Gothic", size: 24 },
          paragraph: { spacing: { line: 276 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 720, bottom: 720, left: 720 }, // 0.5 inch margins
          },
        },
        children: [
          ...(logoImage
            ? [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [logoImage],
                  spacing: { after: 150 },
                }),
              ]
            : []),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: schoolName.toUpperCase(),
                bold: true,
                color: "000000",
                size: 36, // ~18pt
              }),
            ],
            spacing: { after: 80 },
          }),
          new Paragraph({
            text: schoolAddress,
            alignment: AlignmentType.CENTER,
            spacing: { after: 50 },
          }),
          new Paragraph({
            text: `Email: ${contactEmail} | Phone: ${contactPhone}`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),

          new Paragraph({ text: "", spacing: { after: 200 } }), // Spacer
          ...content,
          ...signatureBlock,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `admission_letter_${student.admission_number}_${templateId}.docx`;
  saveAs(blob, fileName);
  return fileName;
};
