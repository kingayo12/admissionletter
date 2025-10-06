import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Student } from "../hooks/useStudents";
import { SchoolSettings } from "../hooks/useSchoolSettings";

// ============================================================================
// Generate HTML content for admission letter (with logo + dynamic signature)
// ============================================================================
export const generateAdmissionLetterHTML = (
  student: Student,
  settings: SchoolSettings | null,
  templateId: string,
): string => {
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

  // Determine section type (Secondary vs. Primary)
  const isSecondary = templateId === "SSS" || templateId === "JSS";

  // Corrected: ensure cross-mapping (Primary uses Head Teacher, Secondary uses Principal)
  const signerName = isSecondary
    ? settings?.secondary_signatory_name || "MR. DAVID OLAJIDE"
    : settings?.primary_signatory_name || "MR. A. OKOH";
  const signerTitle = isSecondary ? "Principal" : "Head Teacher";

  const signatureUrl = isSecondary
    ? settings?.secondary_signature_url
    : settings?.primary_signature_url;

  // Reference numbers, titles, and document requirements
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

  // Letter body
  const letterBody = `
    
    <p style="margin-bottom: 10px;"><strong>Ref:</strong> ${refNumber}</p>
    <p style="text-align: right; float: right;"><strong>Date:</strong> ${date}</p>

    <p style="margin-bottom: 10px;">Kaduna</p>
    <div style="margin-bottom: 20px;">
      <p style="margin: 0;">Dear <span style="font-weight: 800;">${
        student.parent_guardian_name
      }</span> ,</p>
    </div>

    <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0;">${greetingTitle}</h3>

    <p style="line-height: 1.5; margin-bottom: 15px;">
      With reference to the outcome of the entrance examination your ward sat for, we are pleased to
      inform you that your ward, <strong style="text-transform:Capitalize">${
        student.student_name
      }</strong>, has been offered a
      provisional admission into <strong>${student.class}</strong> at ${schoolName}.
    </p>
    

    <p style="line-height: 1.5;">
      We believe that ${schoolName} is the ideal place for your ward to grow and develop, and we are
      confident that our school’s values and mission align with your goals for your child's education.
      Please confirm your acceptance of this offer by signing the attached form upon receiving this letter.
    </p>

    <p style="font-weight: bold; margin-top: 20px; style="line-height: 1.5;">
      You are also requested to present the following documents at the time of registration and fees payment:
    </p>
    <ul style="padding-left: 20px;">
      ${requiredDocs.map((doc) => `<li>${doc}</li>`).join("")}
    </ul>

    <p style="margin-top: 20px; line-height: 1.5;">
      Attached is a document that has all the necessary details of fees and other requirements to complete
      your enrolment process. Thank you for your interest in our school and we hope to see you soon.
      Congratulations once again as we welcome you to the ${schoolName} Family.
    </p>

    <p style="margin-top: 40px; font-weight: bold;">Best regards,</p>
  `;

  // Full HTML with logo and signature
  const fullHtml = `
  <div style="font-family: 'Century Gothic', 'Gill Sans MT', Calibri, sans-serif; max-width: 800px; margin: 0 auto; padding: 10px 20px;">

    <!-- Logo and Header -->
    <div style="text-align: center; margin-bottom: 20px; width: 100%;">
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
        ${
          logoUrl
            ? `<img src="${logoUrl}" alt="School Logo" crossorigin="anonymous" style="height: 80px; object-fit: contain; margin-bottom: 10px;" />`
            : ""
        }
        </div>
      <h1 style="font-size: 22px; font-weight:800; margin: 0;">${schoolName}</h1>
      <p style="font-size: 14px; margin: 5px 0;">${schoolAddress}</p>
      <p style="font-size: 14px; margin: 2px 0;">Email: ${contactEmail} | Phone: ${contactPhone}</p>
    </div>

    <hr style="border: 0; border-top: 1px solid #000; margin-bottom: 25px;">
    ${letterBody}

    <!-- Signature section -->
    <div style="text-align: left;">
      ${
        signatureUrl
          ? `<img src="${signatureUrl}" alt="Signature" style="width: 130px; height: auto; display: inline-block;" />`
          : ""
      }
    
      <p style="margin: 0; font-weight: bold;">${signerName}</p>
      <p style="margin: 2px 0 0 0; font-size: 12px;">${signerTitle}</p>
    </div>
  </div>
  `;

  return fullHtml;
};

// ============================================================================
// Generate and download the Admission Letter as PDF
// ============================================================================
export const generateAdmissionLetterPDF = async (
  student: Student,
  settings: SchoolSettings | null,
  templateId: string,
) => {
  const htmlContent = generateAdmissionLetterHTML(student, settings, templateId);

  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = htmlContent;
  tempDiv.style.width = "210mm";
  tempDiv.style.background = "#fff";
  document.body.appendChild(tempDiv);

  try {
    const canvas = await html2canvas(tempDiv, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      scrollY: 0,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    const fileName = `admission_letter_${student.admission_number}_${templateId}.pdf`;
    pdf.save(fileName);
  } catch (error) {
    console.error("Error generating PDF:", error);
    throw new Error("PDF generation failed.");
  } finally {
    document.body.removeChild(tempDiv);
  }
};
