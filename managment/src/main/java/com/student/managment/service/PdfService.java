package com.student.managment.service;

import java.io.ByteArrayOutputStream;
import java.util.List;

import org.springframework.stereotype.Service;

import com.itextpdf.text.Document;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.PageSize;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.student.managment.entity.Order;

@Service
public class PdfService {

	public byte[] generateOrderReceipt(
	        List<Order> orders,
	        String customerName,
	        String email,
	        String phone,
	        String address,
	        String city,
	        String pincode,
	        String razorpayOrderId,
	        String razorpayPaymentId,
	        String razorpaySignature,
	        String paymentMethod,
	        double totalAmount
	) {
	    try {
	        ByteArrayOutputStream out = new ByteArrayOutputStream();

	        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
	        PdfWriter.getInstance(document, out);
	        document.open();

	        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
	        Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
	        Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 11);

	        // Title
	        Paragraph title = new Paragraph("PAYMENT RECEIPT", titleFont);
	        title.setAlignment(Element.ALIGN_CENTER);
	        document.add(title);

	        document.add(new Paragraph(" "));

	        // Company Info
	        document.add(new Paragraph("Student Management System", boldFont));
	        document.add(new Paragraph("Pune, Maharashtra, India", normalFont));
	        document.add(new Paragraph("Email: support@studentmanagement.com", normalFont));
	        document.add(new Paragraph("Phone: +91 9876543210", normalFont));
	        document.add(new Paragraph(" "));

	        // Customer Info
	        document.add(new Paragraph("Customer Details", boldFont));
	        document.add(new Paragraph("Name: " + customerName, normalFont));
	        document.add(new Paragraph("Email: " + email, normalFont));
	        document.add(new Paragraph("Phone: " + phone, normalFont));
	        document.add(new Paragraph("Address: " + address + ", " + city + " - " + pincode, normalFont));
	        document.add(new Paragraph(" "));

	        // Payment Info
	        document.add(new Paragraph("Payment Details", boldFont));
	        document.add(new Paragraph("Payment Gateway: Razorpay", normalFont));
	        document.add(new Paragraph("Razorpay Order ID: " + razorpayOrderId, normalFont));
	        document.add(new Paragraph("Razorpay Payment ID: " + razorpayPaymentId, normalFont));
	        document.add(new Paragraph("Razorpay Signature: " + razorpaySignature, normalFont));
	        document.add(new Paragraph("Payment Method: " + paymentMethod, normalFont));
	        document.add(new Paragraph("Payment Status: SUCCESS", normalFont));
	        document.add(new Paragraph("Payment Date: " + java.time.LocalDateTime.now(), normalFont));
	        document.add(new Paragraph(" "));

	        // Table
	        PdfPTable table = new PdfPTable(6);
	        table.setWidthPercentage(100);

	        table.addCell("Sr No");
	        table.addCell("Course");
	        table.addCell("Batch");
	        table.addCell("Qty");
	        table.addCell("Price");
	        table.addCell("Total");

	        int i = 1;
	        for (Order order : orders) {
	            table.addCell(String.valueOf(i++));
	            table.addCell(order.getCourse().getCourseName());
	            table.addCell(order.getBatch() != null ? order.getBatch().getBatchName() : "N/A");
	            table.addCell(String.valueOf(order.getQuantity()));
	            table.addCell("₹ " + order.getCourse().getPrice());
	            table.addCell("₹ " + order.getAmount());
	        }

	        document.add(table);

	        document.add(new Paragraph(" "));
	        document.add(new Paragraph("Final Amount Paid: ₹ " + totalAmount, boldFont));
	        document.add(new Paragraph(" "));
	        document.add(new Paragraph("Thank you for your purchase!", boldFont));
	        document.add(new Paragraph("This is a system generated receipt.", normalFont));

	        document.close();
	        return out.toByteArray();

	    } catch (Exception e) {
	        throw new RuntimeException("Failed to generate PDF receipt", e);
	    }
	}
}