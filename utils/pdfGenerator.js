import jsPDF from 'jspdf';

export const generateTaxReportPDF = (userData, calculationResult) => {
  const doc = new jsPDF();
  
  // Colors
  const amberColor = [245, 158, 11]; // #F59E0B
  const cyanColor = [6, 182, 212]; // #06B6D4
  const darkGray = [31, 41, 55]; // #1F2937
  const lightGray = [243, 244, 246]; // #F3F4F6
  
  let yPosition = 20;
  
  // ========== HEADER ==========
  doc.setFillColor(...amberColor);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('HERO TAX ASSIST™', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Personal Tax Summary Report', 105, 28, { align: 'center' });
  doc.text('2026 Tax Year - Nigeria', 105, 34, { align: 'center' });
  
  yPosition = 50;
  
  // ========== CLIENT INFO ==========
  doc.setTextColor(...darkGray);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Client: ${userData.name}`, 20, yPosition);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-NG', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })}`, 20, yPosition + 6);
  
  yPosition += 20;
  
  // ========== KEY METRICS BOXES ==========
  const boxWidth = 55;
  const boxHeight = 25;
  const boxY = yPosition;
  
  // Total Income Box
  doc.setFillColor(220, 252, 231); // green-100
  doc.roundedRect(20, boxY, boxWidth, boxHeight, 3, 3, 'F');
  doc.setDrawColor(187, 247, 208); // green-200
  doc.setLineWidth(0.5);
  doc.roundedRect(20, boxY, boxWidth, boxHeight, 3, 3, 'S');
  
  doc.setFontSize(8);
  doc.setTextColor(21, 128, 61); // green-700
  doc.text('Total Annual Income', 22, boxY + 6);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`₦ ${calculationResult.totalIncome.toLocaleString()}`, 22, boxY + 16);
  
  // Total Tax Box
  doc.setFillColor(254, 226, 226); // red-100
  doc.roundedRect(80, boxY, boxWidth, boxHeight, 3, 3, 'F');
  doc.setDrawColor(254, 202, 202); // red-200
  doc.roundedRect(80, boxY, boxWidth, boxHeight, 3, 3, 'S');
  
  doc.setFontSize(8);
  doc.setTextColor(185, 28, 28); // red-700
  doc.text('Total Tax Payable', 82, boxY + 6);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`₦ ${calculationResult.totalTax.toLocaleString()}`, 82, boxY + 16);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`₦ ${calculationResult.monthlyTax.toLocaleString()} / month`, 82, boxY + 21);
  
  // Monthly Take-Home Box
  doc.setFillColor(207, 250, 254); // cyan-100
  doc.roundedRect(140, boxY, boxWidth, boxHeight, 3, 3, 'F');
  doc.setDrawColor(165, 243, 252); // cyan-200
  doc.roundedRect(140, boxY, boxWidth, boxHeight, 3, 3, 'S');
  
  doc.setFontSize(8);
  doc.setTextColor(14, 116, 144); // cyan-700
  doc.text('Monthly Take-Home', 142, boxY + 6);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`₦ ${calculationResult.monthlyTakeHome.toLocaleString()}`, 142, boxY + 16);
  
  yPosition = boxY + boxHeight + 15;
  
  // ========== INCOME BREAKDOWN ==========
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkGray);
  doc.text('Income Breakdown', 20, yPosition);
  yPosition += 8;
  
  // Table header
  doc.setFillColor(...lightGray);
  doc.rect(20, yPosition, 170, 8, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Income Source', 22, yPosition + 5);
  doc.text('Amount (₦)', 150, yPosition + 5);
  yPosition += 8;
  
  // Table rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  
  const incomeItems = [
    { label: 'Salary Income', value: calculationResult.incomeBreakdown.salary },
    { label: 'Freelance Income', value: calculationResult.incomeBreakdown.freelance },
    { label: 'Investment Income', value: calculationResult.incomeBreakdown.investment },
    { label: 'Rental Income', value: calculationResult.incomeBreakdown.rental },
    { label: 'Benefits-in-Kind', value: calculationResult.incomeBreakdown.bik },
  ];
  
  // Add custom incomes
  calculationResult.incomeBreakdown.customIncomes.forEach(income => {
    if (parseFloat(income.amount) > 0) {
      incomeItems.push({ label: income.name, value: parseFloat(income.amount) });
    }
  });
  
  incomeItems.forEach((item, index) => {
    if (item.value > 0) {
      const bgColor = index % 2 === 0 ? [255, 255, 255] : lightGray;
      doc.setFillColor(...bgColor);
      doc.rect(20, yPosition, 170, 7, 'F');
      
      doc.text(item.label, 22, yPosition + 5);
      doc.text(item.value.toLocaleString(), 150, yPosition + 5);
      yPosition += 7;
    }
  });
  
  // Total row
  doc.setFillColor(...amberColor);
  doc.rect(20, yPosition, 170, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL INCOME', 22, yPosition + 5);
  doc.text(calculationResult.totalIncome.toLocaleString(), 150, yPosition + 5);
  yPosition += 15;
  
  // ========== DEDUCTIONS & RELIEFS ==========
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkGray);
  doc.text('Deductions & Reliefs', 20, yPosition);
  yPosition += 8;
  
  // Table header
  doc.setFillColor(...lightGray);
  doc.rect(20, yPosition, 170, 8, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Deduction Type', 22, yPosition + 5);
  doc.text('Amount (₦)', 150, yPosition + 5);
  yPosition += 8;
  
  // Deduction rows
  doc.setFont('helvetica', 'normal');
  const deductions = [
    { label: 'Pension Contribution (8%)', value: calculationResult.pensionDeduction },
    { label: 'NHF (2.5%)', value: calculationResult.nhfDeduction },
    { label: 'Consolidated Relief', value: calculationResult.consolidatedRelief },
  ];
  
  deductions.forEach((item, index) => {
    const bgColor = index % 2 === 0 ? [255, 255, 255] : lightGray;
    doc.setFillColor(...bgColor);
    doc.rect(20, yPosition, 170, 7, 'F');
    
    doc.text(item.label, 22, yPosition + 5);
    doc.text(item.value.toLocaleString(), 150, yPosition + 5);
    yPosition += 7;
  });
  
  // Total deductions
  doc.setFillColor(...cyanColor);
  doc.rect(20, yPosition, 170, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL DEDUCTIONS', 22, yPosition + 5);
  doc.text(calculationResult.totalDeductions.toLocaleString(), 150, yPosition + 5);
  yPosition += 15;
// ========== NEW PAGE FOR TAX CALCULATION ==========
  doc.addPage();
  yPosition = 20;
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkGray);
  doc.text('Tax Calculation Breakdown', 20, yPosition);
  yPosition += 10;
  
  // Taxable Income
  doc.setFillColor(254, 243, 199); // amber-100
  doc.roundedRect(20, yPosition, 170, 12, 2, 2, 'F');
  doc.setFontSize(10);
  doc.setTextColor(...darkGray);
  doc.text('Taxable Income:', 25, yPosition + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`₦ ${calculationResult.taxableIncome.toLocaleString()}`, 150, yPosition + 8);
  yPosition += 20;
  
  // Tax brackets table
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(...lightGray);
  doc.rect(20, yPosition, 170, 8, 'F');
  doc.text('Tax Bracket', 22, yPosition + 5);
  doc.text('Rate', 100, yPosition + 5);
  doc.text('Tax Amount (₦)', 150, yPosition + 5);
  yPosition += 8;
  
  doc.setFont('helvetica', 'normal');
  calculationResult.breakdownDetails.forEach((detail, index) => {
    const bgColor = index % 2 === 0 ? [255, 255, 255] : lightGray;
    doc.setFillColor(...bgColor);
    doc.rect(20, yPosition, 170, 7, 'F');
    
    doc.text(detail.bracket, 22, yPosition + 5);
    doc.text(`${detail.rate}%`, 100, yPosition + 5);
    doc.text(detail.tax.toLocaleString(), 150, yPosition + 5);
    yPosition += 7;
  });
  
  // Total tax
  doc.setFillColor(220, 38, 38); // red-600
  doc.rect(20, yPosition, 170, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('TOTAL TAX PAYABLE', 22, yPosition + 7);
  doc.text(calculationResult.totalTax.toLocaleString(), 150, yPosition + 7);
  yPosition += 20;
  
  // ========== RECOMMENDATIONS ==========
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkGray);
  doc.text('Tax Optimization Recommendations', 20, yPosition);
  yPosition += 8;
  
  doc.setFillColor(236, 254, 255); // cyan-50
  doc.roundedRect(20, yPosition, 170, 45, 3, 3, 'F');
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...darkGray);
  
  const recommendations = [
    '• Consider increasing your pension contributions beyond the minimum 8%',
    '• Ensure all business expenses are properly documented (for freelance income)',
    '• Explore tax-efficient investment structures like bonds or mutual funds',
    '• Consult with a tax professional to review your income structure',
    '• Keep detailed records of all deductible expenses throughout the year',
    '• Plan major purchases to maximize tax benefits'
  ];
  
  recommendations.forEach((rec, index) => {
    doc.text(rec, 25, yPosition + 6 + (index * 7));
  });
  
  yPosition += 55;
  
  // ========== HEROPLUS CTA ==========
  doc.setFillColor(147, 51, 234); // purple-600
  doc.roundedRect(20, yPosition, 170, 35, 3, 3, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Want Expert Tax Review & Filing?', 105, yPosition + 10, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Our HeroPlus advisors can verify your calculations, optimize deductions,', 105, yPosition + 18, { align: 'center' });
  doc.text('and handle your tax filing from start to finish.', 105, yPosition + 24, { align: 'center' });
  
  doc.setFontSize(9);
  doc.text('📞 Book your free 15-minute consultation today!', 105, yPosition + 30, { align: 'center' });
  
  // ========== FOOTER ==========
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175); // gray-400
    doc.setFont('helvetica', 'normal');
    doc.text(
      `HERO TAX ASSIST™ | Page ${i} of ${pageCount} | Generated ${new Date().toLocaleDateString()}`,
      105,
      285,
      { align: 'center' }
    );
    
    doc.setTextColor(107, 114, 128); // gray-500
    doc.text(
      'This is a computer-generated report. For official tax filing, consult with HeroPlus advisors.',
      105,
      290,
      { align: 'center' }
    );
  }
  
  // ========== SAVE PDF ==========
  const filename = `HeroTax_${userData.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
  
  return filename;
};