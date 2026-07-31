const PDFDocument = require('pdfkit');

function generateInvoicePDF(order, items) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers = [];

      doc.on('data', chunk => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      const gstin = process.env.GSTIN || '27AAAAA0000A1Z5';
      const fssai = process.env.FSSAI_LICENSE_NUMBER || '10020022001482';

      // Header
      doc.fillColor('#0f172a').fontSize(22).text('GymSuppli', 40, 40, { weight: 'bold' });
      doc.fillColor('#64748b').fontSize(9).text('Premium Fitness Supplements', 40, 65);
      doc.text(`GSTIN: ${gstin} | FSSAI Lic No: ${fssai}`, 40, 78);
      doc.text('Support Email: support@gymsuppli.com', 40, 91);

      // Tax Invoice Title
      doc.fillColor('#0f172a').fontSize(16).text('TAX INVOICE', 400, 40, { align: 'right' });
      doc.fillColor('#64748b').fontSize(9).text(`Invoice No: INV-${order.order_uid}`, 400, 62, { align: 'right' });
      doc.text(`Date: ${new Date(order.created_at || Date.now()).toLocaleDateString('en-IN')}`, 400, 75, { align: 'right' });
      doc.text(`Payment Status: ${(order.payment_status || 'Pending').toUpperCase()}`, 400, 88, { align: 'right' });
      doc.text(`Payment Method: ${order.payment_method}`, 400, 101, { align: 'right' });

      // Divider line
      doc.moveTo(40, 120).lineTo(555, 120).strokeColor('#cbd5e1').stroke();

      // Customer Details
      doc.fillColor('#0f172a').fontSize(11).text('Billed & Shipped To:', 40, 135);
      doc.fillColor('#334155').fontSize(10).text(`${order.name}`, 40, 150);
      doc.text(`${order.address}, ${order.city} - ${order.pincode}`, 40, 164);
      doc.text(`Email: ${order.email} | Phone: ${order.phone}`, 40, 178);

      // Table Header
      let y = 210;
      doc.rect(40, y, 515, 22).fill('#f1f5f9');
      doc.fillColor('#0f172a').fontSize(9)
         .text('Item Description', 50, y + 6)
         .text('Qty', 300, y + 6, { width: 40, align: 'center' })
         .text('Unit Price', 350, y + 6, { width: 80, align: 'right' })
         .text('Total (INR)', 440, y + 6, { width: 100, align: 'right' });

      y += 28;

      // Table Items
      items.forEach((item) => {
        const lineTotal = item.price_at_purchase * item.quantity;
        const itemLabel = `${item.name || item.product_name || 'Supplement Item'} (${item.variant_label || ''})`;
        
        doc.fillColor('#334155').fontSize(9)
           .text(itemLabel, 50, y, { width: 240 })
           .text(item.quantity.toString(), 300, y, { width: 40, align: 'center' })
           .text(`₹${item.price_at_purchase.toLocaleString('en-IN')}`, 350, y, { width: 80, align: 'right' })
           .text(`₹${lineTotal.toLocaleString('en-IN')}`, 440, y, { width: 100, align: 'right' });

        y += 22;
      });

      doc.moveTo(40, y + 5).lineTo(555, y + 5).strokeColor('#cbd5e1').stroke();
      y += 15;

      // GST Calculation breakdown (Prices inclusive of 18% GST)
      const subtotal = order.subtotal || 0;
      const discount = order.discount || 0;
      const totalAmount = order.total || Math.max(0, subtotal - discount);
      
      // Calculate taxable value and GST breakdown (assuming 18% total GST: 9% CGST + 9% SGST)
      const taxableValue = Math.round((totalAmount / 1.18) * 100) / 100;
      const gstAmount = Math.round((totalAmount - taxableValue) * 100) / 100;
      const cgst = Math.round((gstAmount / 2) * 100) / 100;
      const sgst = Math.round((gstAmount / 2) * 100) / 100;

      // Summary Table
      doc.fillColor('#64748b').fontSize(9);
      doc.text('Subtotal:', 340, y, { width: 100, align: 'right' });
      doc.fillColor('#0f172a').text(`₹${subtotal.toLocaleString('en-IN')}`, 440, y, { width: 100, align: 'right' });
      y += 16;

      if (discount > 0) {
        doc.fillColor('#64748b').text('Discount:', 340, y, { width: 100, align: 'right' });
        doc.fillColor('#16a34a').text(`-₹${discount.toLocaleString('en-IN')}`, 440, y, { width: 100, align: 'right' });
        y += 16;
      }

      doc.fillColor('#64748b').text('Taxable Amount:', 340, y, { width: 100, align: 'right' });
      doc.fillColor('#0f172a').text(`₹${taxableValue.toLocaleString('en-IN')}`, 440, y, { width: 100, align: 'right' });
      y += 16;

      doc.fillColor('#64748b').text('CGST (9%):', 340, y, { width: 100, align: 'right' });
      doc.fillColor('#0f172a').text(`₹${cgst.toLocaleString('en-IN')}`, 440, y, { width: 100, align: 'right' });
      y += 16;

      doc.fillColor('#64748b').text('SGST (9%):', 340, y, { width: 100, align: 'right' });
      doc.fillColor('#0f172a').text(`₹${sgst.toLocaleString('en-IN')}`, 440, y, { width: 100, align: 'right' });
      y += 20;

      doc.rect(340, y - 4, 215, 24).fill('#0f172a');
      doc.fillColor('#ffffff').fontSize(10).text('Total Amount Paid:', 350, y, { width: 100 });
      doc.text(`₹${totalAmount.toLocaleString('en-IN')}`, 440, y, { width: 100, align: 'right' });

      // Footer disclaimer
      y += 50;
      doc.fillColor('#94a3b8').fontSize(8).text('This is a computer-generated GST tax invoice. No signature required.', 40, y, { align: 'center' });
      doc.text('Thank you for shopping with GymSuppli!', 40, y + 12, { align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = generateInvoicePDF;
