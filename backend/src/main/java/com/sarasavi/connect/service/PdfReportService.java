package com.sarasavi.connect.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.sarasavi.connect.model.Evaluation;
import com.sarasavi.connect.model.Placement;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class PdfReportService {

    public byte[] generatePlacementSummaryPdf(Placement placement, Evaluation evaluation) {
        Document document = new Document(PageSize.A4, 36, 36, 40, 40);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Saffron/Orange Banner Top Flag Strip
            PdfPTable banner = new PdfPTable(4);
            banner.setWidthPercentage(100);
            banner.setWidths(new float[]{1, 1, 1, 1});

            PdfPCell c1 = new PdfPCell(); c1.setBackgroundColor(new Color(255, 190, 41)); c1.setFixedHeight(4); c1.setBorder(Rectangle.NO_BORDER); banner.addCell(c1);
            PdfPCell c2 = new PdfPCell(); c2.setBackgroundColor(new Color(0, 127, 124)); c2.setFixedHeight(4); c2.setBorder(Rectangle.NO_BORDER); banner.addCell(c2);
            PdfPCell c3 = new PdfPCell(); c3.setBackgroundColor(new Color(255, 107, 0)); c3.setFixedHeight(4); c3.setBorder(Rectangle.NO_BORDER); banner.addCell(c3);
            PdfPCell c4 = new PdfPCell(); c4.setBackgroundColor(new Color(138, 21, 56)); c4.setFixedHeight(4); c4.setBorder(Rectangle.NO_BORDER); banner.addCell(c4);
            document.add(banner);

            document.add(new Paragraph(" "));

            // Title
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, new Color(15, 23, 42));
            Paragraph title = new Paragraph("SARASAVI CONNECT", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 10, new Color(100, 116, 139));
            Paragraph sub = new Paragraph("INDUSTRIAL TRAINING & INTERNSHIP COMPLETION RECORD", subFont);
            sub.setAlignment(Element.ALIGN_CENTER);
            document.add(sub);

            // Prominent disclaimer banner
            PdfPTable noticeTable = new PdfPTable(1);
            noticeTable.setWidthPercentage(100);
            noticeTable.setSpacingBefore(12f);
            noticeTable.setSpacingAfter(12f);

            PdfPCell noticeCell = new PdfPCell();
            noticeCell.setBackgroundColor(new Color(255, 251, 235));
            noticeCell.setBorderColor(new Color(245, 158, 11));
            noticeCell.setPadding(8f);

            Font noticeFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, new Color(180, 83, 9));
            Paragraph noticePara = new Paragraph(
                    "NOTICE: THIS IS A SYSTEM-GENERATED INDUSTRIAL TRAINING RECORD FROM SARASAVI CONNECT. " +
                    "IT REPRESENTS VERIFIED PLACEMENT PARTICIPATION AND SUPERVISOR EVALUATION DATA. " +
                    "THIS DOCUMENT IS NOT AN OFFICIAL INSTITUTE-ISSUED DEGREE OR DIPLOMA CERTIFICATE.",
                    noticeFont
            );
            noticePara.setAlignment(Element.ALIGN_CENTER);
            noticeCell.addElement(noticePara);
            noticeTable.addCell(noticeCell);
            document.add(noticeTable);

            // Trainee & Company Details
            Font secFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, new Color(15, 23, 42));
            Paragraph sec1 = new Paragraph("TRAINEE & PLACEMENT PROFILE", secFont);
            sec1.setSpacingAfter(6f);
            document.add(sec1);

            PdfPTable details = new PdfPTable(2);
            details.setWidthPercentage(100);
            details.setWidths(new float[]{1, 1});

            Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, new Color(71, 85, 105));
            Font valFont = FontFactory.getFont(FontFactory.HELVETICA, 9, new Color(15, 23, 42));

            addTableRow(details, "Student Name:", placement.getStudent().getFullName(), labelFont, valFont);
            addTableRow(details, "Student ID:", placement.getStudent().getStudentId(), labelFont, valFont);
            addTableRow(details, "Academic Program:", placement.getStudent().getProgram() != null ? placement.getStudent().getProgram() : "Undergraduate", labelFont, valFont);
            addTableRow(details, "Institute:", placement.getStudent().getInstitute() != null ? placement.getStudent().getInstitute() : "Higher Education Institute", labelFont, valFont);
            addTableRow(details, "Host Organization:", placement.getCompany().getName(), labelFont, valFont);
            addTableRow(details, "Internship Role:", placement.getInternship().getTitle(), labelFont, valFont);
            addTableRow(details, "Training Duration:", (placement.getStartDate() != null ? placement.getStartDate().toString() : "N/A") + " to " + (placement.getEndDate() != null ? placement.getEndDate().toString() : "N/A"), labelFont, valFont);
            addTableRow(details, "Training Arrangement:", placement.getWorkArrangement() != null ? placement.getWorkArrangement().name() : "HYBRID", labelFont, valFont);
            addTableRow(details, "Coordinator:", placement.getCoordinator() != null ? placement.getCoordinator().getFullName() : "Assigned Training Unit", labelFont, valFont);
            addTableRow(details, "Company Supervisor:", placement.getCompanySupervisor() != null ? placement.getCompanySupervisor().getFullName() : "Industry Mentor", labelFont, valFont);

            document.add(details);

            document.add(new Paragraph(" "));

            // Evaluation Section
            if (evaluation != null) {
                Paragraph sec2 = new Paragraph("SUPERVISOR PERFORMANCE EVALUATION", secFont);
                sec2.setSpacingAfter(6f);
                document.add(sec2);

                PdfPTable evalTable = new PdfPTable(2);
                evalTable.setWidthPercentage(100);
                evalTable.setWidths(new float[]{2, 1});

                addTableRow(evalTable, "Technical Competence & Implementation:", evaluation.getTechnicalRating() + " / 5", labelFont, valFont);
                addTableRow(evalTable, "Communication & Reporting:", evaluation.getCommunicationRating() + " / 5", labelFont, valFont);
                addTableRow(evalTable, "Teamwork & Collaboration:", evaluation.getTeamworkRating() + " / 5", labelFont, valFont);
                addTableRow(evalTable, "Professionalism & Punctuality:", evaluation.getProfessionalismRating() + " / 5", labelFont, valFont);
                addTableRow(evalTable, "Learning Agility & Adaptability:", evaluation.getLearningRating() + " / 5", labelFont, valFont);

                double avg = (evaluation.getTechnicalRating() + evaluation.getCommunicationRating() +
                        evaluation.getTeamworkRating() + evaluation.getProfessionalismRating() +
                        evaluation.getLearningRating()) / 5.0;
                addTableRow(evalTable, "Overall Average Score:", String.format("%.2f / 5.00", avg), labelFont, valFont);

                document.add(evalTable);

                if (evaluation.getFeedback() != null && !evaluation.getFeedback().isBlank()) {
                    document.add(new Paragraph(" "));
                    Paragraph fbTitle = new Paragraph("Supervisor Written Feedback:", labelFont);
                    document.add(fbTitle);
                    Paragraph fbBody = new Paragraph(evaluation.getFeedback(), valFont);
                    fbBody.setSpacingBefore(3f);
                    document.add(fbBody);
                }
            }

            document.add(new Paragraph(" "));

            // Sign-off status
            PdfPTable signOff = new PdfPTable(2);
            signOff.setWidthPercentage(100);
            signOff.setSpacingBefore(18f);

            PdfPCell leftSign = new PdfPCell();
            leftSign.setBorder(Rectangle.NO_BORDER);
            leftSign.addElement(new Paragraph("Status: " + placement.getStatus().name(), FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, new Color(16, 185, 129))));
            leftSign.addElement(new Paragraph("Generated: " + LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE), FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY)));
            signOff.addCell(leftSign);

            PdfPCell rightSign = new PdfPCell();
            rightSign.setBorder(Rectangle.NO_BORDER);
            rightSign.setHorizontalAlignment(Element.ALIGN_RIGHT);
            Paragraph sysStamp = new Paragraph("Authenticated by Sarasavi Connect Engine\nSystem Record ID: SC-PL-" + placement.getId(), FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY));
            sysStamp.setAlignment(Element.ALIGN_RIGHT);
            rightSign.addElement(sysStamp);
            signOff.addCell(rightSign);

            document.add(signOff);

            document.close();
            return out.toByteArray();

        } catch (DocumentException e) {
            throw new RuntimeException("Error rendering PDF report: " + e.getMessage(), e);
        }
    }

    private void addTableRow(PdfPTable table, String label, String value, Font labelFont, Font valFont) {
        PdfPCell lCell = new PdfPCell(new Phrase(label, labelFont));
        lCell.setPadding(4f);
        lCell.setBorderColor(new Color(226, 232, 240));
        lCell.setBackgroundColor(new Color(248, 250, 252));
        table.addCell(lCell);

        PdfPCell vCell = new PdfPCell(new Phrase(value != null ? value : "N/A", valFont));
        vCell.setPadding(4f);
        vCell.setBorderColor(new Color(226, 232, 240));
        table.addCell(vCell);
    }
}
