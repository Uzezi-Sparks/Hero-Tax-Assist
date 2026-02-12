import React from 'react';
import { X, Download } from 'lucide-react';

export default function PDFPreview({ userData, calculationResult, onClose, onDownload }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b-2 border-gray-200 p-6 flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold text-gray-800">PDF Report Preview</h3>
            <p className="text-sm text-gray-600 mt-1">Review before downloading</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* PDF Content Preview */}
        <div className="p-8 bg-gray-50">
          {/* Page 1 Simulation */}
          <div className="bg-white shadow-xl rounded-lg p-8 mb-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white p-8 rounded-t-lg -mt-8 -mx-8 mb-6">
              <h1 className="text-3xl font-bold text-center mb-2">HERO TAX ASSIST™</h1>
              <p className="text-center text-amber-100">Personal Tax Summary Report</p>
              <p className="text-center text-amber-100 text-sm">2026 Tax Year - Nigeria</p>
            </div>

            {/* Client Info */}
            <div className="mb-6">
              <p className="text-sm text-gray-600">Client: <span className="font-semibold text-gray-800">{userData.name}</span></p>
              <p className="text-sm text-gray-600">Generated: {new Date().toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* Key Metrics */}
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <div className="bg-green-50 border-2 border-green-200 p-4 rounded-lg">
                <p className="text-xs text-green-700 mb-1">Total Annual Income</p>
                <p className="text-2xl font-bold text-green-800">₦ {calculationResult.totalIncome.toLocaleString()}</p>
              </div>
              <div className="bg-red-50 border-2 border-red-200 p-4 rounded-lg">
                <p className="text-xs text-red-700 mb-1">Total Tax Payable</p>
                <p className="text-2xl font-bold text-red-800">₦ {calculationResult.totalTax.toLocaleString()}</p>
                <p className="text-xs text-red-600 mt-1">₦ {calculationResult.monthlyTax.toLocaleString()} / month</p>
              </div>
              <div className="bg-cyan-50 border-2 border-cyan-200 p-4 rounded-lg">
                <p className="text-xs text-cyan-700 mb-1">Monthly Take-Home</p>
                <p className="text-2xl font-bold text-cyan-800">₦ {calculationResult.monthlyTakeHome.toLocaleString()}</p>
              </div>
            </div>

            {/* Income Breakdown Table */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-800 mb-3">Income Breakdown</h3>
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left p-2 text-sm font-semibold text-gray-700">Income Source</th>
                    <th className="text-right p-2 text-sm font-semibold text-gray-700">Amount (₦)</th>
                  </tr>
                </thead>
                <tbody>
                  {calculationResult.incomeBreakdown.salary > 0 && (
                    <tr className="border-b border-gray-200">
                      <td className="p-2 text-sm">Salary Income</td>
                      <td className="p-2 text-sm text-right font-medium">{calculationResult.incomeBreakdown.salary.toLocaleString()}</td>
                    </tr>
                  )}
                  {calculationResult.incomeBreakdown.freelance > 0 && (
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <td className="p-2 text-sm">Freelance Income</td>
                      <td className="p-2 text-sm text-right font-medium">{calculationResult.incomeBreakdown.freelance.toLocaleString()}</td>
                    </tr>
                  )}
                  {calculationResult.incomeBreakdown.investment > 0 && (
                    <tr className="border-b border-gray-200">
                      <td className="p-2 text-sm">Investment Income</td>
                      <td className="p-2 text-sm text-right font-medium">{calculationResult.incomeBreakdown.investment.toLocaleString()}</td>
                    </tr>
                  )}
                  {calculationResult.incomeBreakdown.rental > 0 && (
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <td className="p-2 text-sm">Rental Income</td>
                      <td className="p-2 text-sm text-right font-medium">{calculationResult.incomeBreakdown.rental.toLocaleString()}</td>
                    </tr>
                  )}
                  {calculationResult.incomeBreakdown.bik > 0 && (
                    <tr className="border-b border-gray-200">
                      <td className="p-2 text-sm">Benefits-in-Kind</td>
                      <td className="p-2 text-sm text-right font-medium">{calculationResult.incomeBreakdown.bik.toLocaleString()}</td>
                    </tr>
                  )}
                  {calculationResult.incomeBreakdown.customIncomes.map((income, idx) => (
                    parseFloat(income.amount) > 0 && (
                      <tr key={idx} className={`border-b border-gray-200 ${idx % 2 === 0 ? 'bg-gray-50' : ''}`}>
                        <td className="p-2 text-sm">{income.name}</td>
                        <td className="p-2 text-sm text-right font-medium">{parseFloat(income.amount).toLocaleString()}</td>
                      </tr>
                    )
                  ))}
                  <tr className="bg-amber-500 text-white font-bold">
                    <td className="p-2">TOTAL INCOME</td>
                    <td className="p-2 text-right">{calculationResult.totalIncome.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Deductions Table */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-800 mb-3">Deductions & Reliefs</h3>
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left p-2 text-sm font-semibold text-gray-700">Deduction Type</th>
                    <th className="text-right p-2 text-sm font-semibold text-gray-700">Amount (₦)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-200">
                    <td className="p-2 text-sm">Pension Contribution (8%)</td>
                    <td className="p-2 text-sm text-right font-medium">{calculationResult.pensionDeduction.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <td className="p-2 text-sm">NHF (2.5%)</td>
                    <td className="p-2 text-sm text-right font-medium">{calculationResult.nhfDeduction.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b border-gray-200">
                    <td className="p-2 text-sm">Consolidated Relief</td>
                    <td className="p-2 text-sm text-right font-medium">{calculationResult.consolidatedRelief.toLocaleString()}</td>
                  </tr>
                  <tr className="bg-cyan-500 text-white font-bold">
                    <td className="p-2">TOTAL DEDUCTIONS</td>
                    <td className="p-2 text-right">{calculationResult.totalDeductions.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-xs text-gray-400 text-center mt-8 pt-4 border-t border-gray-200">
              Page 1 of 2 | HERO TAX ASSIST™
            </p>
          </div>

          {/* Page 2 Simulation */}
          <div className="bg-white shadow-xl rounded-lg p-8">
            {/* Tax Calculation */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-800 mb-3">Tax Calculation Breakdown</h3>
              
              <div className="bg-amber-100 border-2 border-amber-300 p-4 rounded-lg mb-4">
                <p className="text-sm text-gray-700">Taxable Income: <span className="font-bold text-lg">₦ {calculationResult.taxableIncome.toLocaleString()}</span></p>
              </div>

              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left p-2 text-sm font-semibold text-gray-700">Tax Bracket</th>
                    <th className="text-center p-2 text-sm font-semibold text-gray-700">Rate</th>
                    <th className="text-right p-2 text-sm font-semibold text-gray-700">Tax Amount (₦)</th>
                  </tr>
                </thead>
                <tbody>
                  {calculationResult.breakdownDetails.map((detail, idx) => (
                    <tr key={idx} className={`border-b border-gray-200 ${idx % 2 === 0 ? '' : 'bg-gray-50'}`}>
                      <td className="p-2 text-sm">{detail.bracket}</td>
                      <td className="p-2 text-sm text-center">{detail.rate}%</td>
                      <td className="p-2 text-sm text-right font-medium">{detail.tax.toLocaleString()}</td>
                    </tr>
                  ))}
                  <tr className="bg-red-600 text-white font-bold">
                    <td className="p-2" colSpan="2">TOTAL TAX PAYABLE</td>
                    <td className="p-2 text-right">{calculationResult.totalTax.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Recommendations */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-800 mb-3">Tax Optimization Recommendations</h3>
              <div className="bg-cyan-50 border-2 border-cyan-200 p-4 rounded-lg">
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Consider increasing your pension contributions beyond the minimum 8%</li>
                  <li>• Ensure all business expenses are properly documented (for freelance income)</li>
                  <li>• Explore tax-efficient investment structures like bonds or mutual funds</li>
                  <li>• Consult with a tax professional to review your income structure</li>
                  <li>• Keep detailed records of all deductible expenses throughout the year</li>
                  <li>• Plan major purchases to maximize tax benefits</li>
                </ul>
              </div>
            </div>

            {/* HeroPlus CTA */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-lg text-center">
              <h4 className="text-xl font-bold mb-2">Want Expert Tax Review & Filing?</h4>
              <p className="text-sm mb-1">Our HeroPlus advisors can verify your calculations, optimize deductions,</p>
              <p className="text-sm mb-3">and handle your tax filing from start to finish.</p>
              <p className="text-sm font-semibold">📞 Book your free 15-minute consultation today!</p>
            </div>

            <p className="text-xs text-gray-400 text-center mt-8 pt-4 border-t border-gray-200">
              Page 2 of 2 | This is a computer-generated report. For official tax filing, consult with HeroPlus advisors.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white border-t-2 border-gray-200 p-6 flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold transition"
          >
            Close Preview
          </button>
          <button
            onClick={() => {
              onDownload();
              onClose();
            }}
            className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
          >
            <Download className="w-5 h-5" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}