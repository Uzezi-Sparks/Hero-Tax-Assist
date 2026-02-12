import React, { useState } from 'react';
import { Calculator, MessageSquare, Download, TrendingUp, FileText, Users, BarChart3, DollarSign, AlertCircle, CheckCircle, ArrowRight, Plus, X, Eye } from 'lucide-react';
import { generateTaxReportPDF } from '../utils/pdfGenerator';
import PDFPreview from '../components/PDFPreview';

export default function HeroTaxAssist() {
  const [currentScreen, setCurrentScreen] = useState('landing');
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [userData, setUserData] = useState({
    name: '',
    incomeTypes: [],
    salaryIncome: '',
    freelanceIncome: '',
    investmentIncome: '',
    rentalIncome: '',
    benefitsInKind: '',
    customIncomes: []
  });
  const [customIncomeName, setCustomIncomeName] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showPDFPreview, setShowPDFPreview] = useState(false);
  const [calculationResult, setCalculationResult] = useState(null);

  const taxBrackets = [
    { limit: 300000, rate: 0.07, name: 'First ₦300,000' },
    { limit: 300000, rate: 0.11, name: 'Next ₦300,000' },
    { limit: 500000, rate: 0.15, name: 'Next ₦500,000' },
    { limit: 500000, rate: 0.19, name: 'Next ₦500,000' },
    { limit: 1600000, rate: 0.21, name: 'Next ₦1,600,000' },
    { limit: Infinity, rate: 0.24, name: 'Above ₦3,200,000' }
  ];

  const calculateTax = () => {
    const salary = parseFloat(userData.salaryIncome) || 0;
    const freelance = parseFloat(userData.freelanceIncome) || 0;
    const investment = parseFloat(userData.investmentIncome) || 0;
    const rental = parseFloat(userData.rentalIncome) || 0;
    const bik = parseFloat(userData.benefitsInKind) || 0;
    
    const customTotal = userData.customIncomes.reduce((sum, income) => 
      sum + (parseFloat(income.amount) || 0), 0
    );

    const totalIncome = salary + freelance + investment + rental + bik + customTotal;
    
    const pensionDeduction = salary * 0.08;
    const nhfDeduction = Math.min(salary * 0.025, 200000);
    const consolidatedRelief = Math.max(200000 + 0.2 * totalIncome, 200000 + 0.01 * totalIncome);
    
    const totalDeductions = pensionDeduction + nhfDeduction + consolidatedRelief;
    const taxableIncome = Math.max(totalIncome - totalDeductions, 0);

    let remainingIncome = taxableIncome;
    let totalTax = 0;
    const breakdownDetails = [];

    for (const bracket of taxBrackets) {
      if (remainingIncome <= 0) break;
      
      const taxableAtThisBracket = Math.min(remainingIncome, bracket.limit);
      const taxForBracket = taxableAtThisBracket * bracket.rate;
      
      totalTax += taxForBracket;
      breakdownDetails.push({
        bracket: bracket.name,
        amount: taxableAtThisBracket,
        rate: bracket.rate * 100,
        tax: taxForBracket
      });
      
      remainingIncome -= taxableAtThisBracket;
    }

    const monthlyTax = totalTax / 12;
    const annualTakeHome = totalIncome - totalTax - pensionDeduction - nhfDeduction;
    const monthlyTakeHome = annualTakeHome / 12;

    setCalculationResult({
      totalIncome,
      pensionDeduction,
      nhfDeduction,
      consolidatedRelief,
      totalDeductions,
      taxableIncome,
      totalTax,
      monthlyTax,
      annualTakeHome,
      monthlyTakeHome,
      breakdownDetails,
      incomeBreakdown: {
        salary,
        freelance,
        investment,
        rental,
        bik,
        customIncomes: userData.customIncomes
      }
    });

    setCurrentScreen('results');
  };

  const handleIncomeTypeToggle = (type) => {
    setUserData(prev => ({
      ...prev,
      incomeTypes: prev.incomeTypes.includes(type)
        ? prev.incomeTypes.filter(t => t !== type)
        : [...prev.incomeTypes, type]
    }));
  };

  const addCustomIncome = () => {
    if (!customIncomeName.trim()) return;
    
    setUserData(prev => ({
      ...prev,
      customIncomes: [...prev.customIncomes, { name: customIncomeName, amount: '' }]
    }));
    setCustomIncomeName('');
  };

  const updateCustomIncomeAmount = (index, amount) => {
    setUserData(prev => ({
      ...prev,
      customIncomes: prev.customIncomes.map((income, idx) => 
        idx === index ? { ...income, amount } : income
      )
    }));
  };

  const removeCustomIncome = (index) => {
    setUserData(prev => ({
      ...prev,
      customIncomes: prev.customIncomes.filter((_, idx) => idx !== index)
    }));
  };

  const sendChatMessage = () => {
    if (!chatInput.trim()) return;

    const newMessages = [...chatMessages, { type: 'user', text: chatInput }];
    
    let aiResponse = '';
    const input = chatInput.toLowerCase();
    
    if (input.includes('nhf')) {
      aiResponse = 'NHF (National Housing Fund) is a 2.5% deduction from your basic salary, capped at ₦200,000 annually. It funds housing development in Nigeria under the NTA 2026.';
    } else if (input.includes('pension')) {
      aiResponse = 'Pension contribution is 8% of your salary (employer pays another 10%). This reduces your taxable income and builds your retirement fund.';
    } else if (input.includes('reduce') || input.includes('save')) {
      aiResponse = 'Great question! You can reduce your tax by: 1) Maximizing pension contributions, 2) Claiming all allowable deductions, 3) Structuring income efficiently. Want to book a consultation with our HeroPlus advisors for personalized strategies?';
    } else if (input.includes('freelance')) {
      aiResponse = 'Freelance income is taxed progressively. You can deduct business expenses like equipment, software, and professional services. Keep receipts for tax filing!';
    } else {
      aiResponse = 'I understand your question. Let me help explain your tax situation. Would you like me to break down any specific aspect of your calculation?';
    }

    newMessages.push({ type: 'ai', text: aiResponse });
    setChatMessages(newMessages);
    setChatInput('');
  };

  const generatePDFReport = () => {
    try {
      const filename = generateTaxReportPDF(userData, calculationResult);
      alert(`✅ PDF Report generated successfully!\n\nFile: ${filename}\n\nThe report includes:\n• Income breakdown\n• Tax calculations\n• Deductions summary\n• Personalized recommendations\n• HeroPlus consultation offer`);
    } catch (error) {
      console.error('PDF Generation Error:', error);
      alert('❌ Error generating PDF. Please try again or contact support.');
    }
  };

  if (currentScreen === 'landing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-cyan-50">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-amber-500 p-3 rounded-full">
                <Calculator className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold text-gray-800 mb-4">HERO TAX ASSIST™</h1>
            <p className="text-2xl text-gray-600 mb-8">Understand Your 2026 Nigeria Tax in Minutes</p>
            <p className="text-lg text-gray-500 mb-12">Calculate your take-home pay & tax obligations under the new NTA 2026</p>
            
            <div className="flex gap-4 justify-center flex-wrap">
              <button 
                onClick={() => {
                  setCurrentScreen('onboarding');
                  setOnboardingStep(1);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-lg text-lg font-semibold flex items-center gap-2 transition"
              >
                <Calculator className="w-5 h-5" />
                Calculate My Tax
              </button>
              <button 
                onClick={() => setCurrentScreen('chat')}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-4 rounded-lg text-lg font-semibold flex items-center gap-2 transition"
              >
                <MessageSquare className="w-5 h-5" />
                Ask AI Assistant
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-16">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <TrendingUp className="w-12 h-12 text-amber-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">Multiple Income Sources</h3>
              <p className="text-gray-600">Handle salary, freelance, investments, rental income & more</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <MessageSquare className="w-12 h-12 text-cyan-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">AI-Powered Guidance</h3>
              <p className="text-gray-600">Get instant answers about deductions, reliefs & tax planning</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <FileText className="w-12 h-12 text-amber-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">Detailed Reports</h3>
              <p className="text-gray-600">Download PDF/HTML reports with personalized recommendations</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentScreen === 'onboarding') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-cyan-50 p-4">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-xl p-8 mt-8">
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Let's Get Started</h2>
              <span className="text-sm text-gray-500">Step {onboardingStep} of 3</span>
            </div>
            <div className="flex gap-2">
              <div className={`h-2 flex-1 rounded ${onboardingStep >= 1 ? 'bg-amber-500' : 'bg-gray-200'}`}></div>
              <div className={`h-2 flex-1 rounded ${onboardingStep >= 2 ? 'bg-amber-500' : 'bg-gray-200'}`}></div>
              <div className={`h-2 flex-1 rounded ${onboardingStep >= 3 ? 'bg-amber-500' : 'bg-gray-200'}`}></div>
            </div>
          </div>

          {onboardingStep === 1 && (
            <div>
              <h3 className="text-xl font-semibold mb-4">Hi! I'm Hero Tax Assistant. What's your name?</h3>
              <input
                type="text"
                value={userData.name}
                onChange={(e) => setUserData({...userData, name: e.target.value})}
                placeholder="Enter your full name"
                className="w-full p-4 border-2 border-gray-300 rounded-lg text-lg mb-6 focus:border-amber-500 outline-none"
              />
              <button
                onClick={() => setOnboardingStep(2)}
                disabled={!userData.name}
                className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 text-white py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
              >
                Continue <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {onboardingStep === 2 && (
            <div>
              <h3 className="text-xl font-semibold mb-4">Great, {userData.name}! What types of income do you earn?</h3>
              <p className="text-gray-600 mb-6">Select all that apply</p>
              
              <div className="space-y-3 mb-6">
                {[
                  { id: 'salary', label: 'Salary/Employment Income', icon: <DollarSign /> },
                  { id: 'freelance', label: 'Freelance/Consulting', icon: <Users /> },
                  { id: 'investment', label: 'Investment Income (Dividends, Capital Gains)', icon: <TrendingUp /> },
                  { id: 'rental', label: 'Rental Income', icon: <FileText /> },
                  { id: 'bik', label: 'Benefits-in-Kind (Company Car, Housing)', icon: <BarChart3 /> }
                ].map(type => (
                  <button
                    key={type.id}
                    onClick={() => handleIncomeTypeToggle(type.id)}
                    className={`w-full p-4 border-2 rounded-lg text-left flex items-center gap-3 transition ${
                      userData.incomeTypes.includes(type.id)
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className={`${userData.incomeTypes.includes(type.id) ? 'text-amber-500' : 'text-gray-400'}`}>
                      {type.icon}
                    </div>
                    <span className="flex-1 font-medium">{type.label}</span>
                    {userData.incomeTypes.includes(type.id) && (
                      <CheckCircle className="w-5 h-5 text-amber-500" />
                    )}
                  </button>
                ))}
                
                <div className="border-t-2 border-gray-200 pt-4 mt-4">
                  <p className="text-sm font-semibold text-gray-700 mb-3">Other Income Sources</p>
                  
                  {userData.customIncomes.map((income, idx) => (
                    <div key={idx} className="flex items-center gap-2 mb-2 p-3 bg-cyan-50 border-2 border-cyan-300 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-cyan-600" />
                      <span className="flex-1 font-medium text-gray-800">{income.name}</span>
                      <button
                        onClick={() => removeCustomIncome(idx)}
                        className="text-red-500 hover:text-red-700 transition"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customIncomeName}
                      onChange={(e) => setCustomIncomeName(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addCustomIncome()}
                      placeholder="Enter custom income source (e.g., Royalties, Side business)"
                      className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:border-cyan-500 outline-none text-sm"
                    />
                    <button
                      onClick={addCustomIncome}
                      disabled={!customIncomeName.trim()}
                      className="bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-300 text-white px-4 py-3 rounded-lg transition flex items-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setOnboardingStep(1)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-4 rounded-lg font-semibold transition"
                >
                  Back
                </button>
                <button
                  onClick={() => setOnboardingStep(3)}
                  disabled={userData.incomeTypes.length === 0 && userData.customIncomes.length === 0}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 text-white py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
                >
                  Continue <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {onboardingStep === 3 && (
            <div>
              <h3 className="text-xl font-semibold mb-4">Perfect! Now let's enter your income amounts</h3>
              <p className="text-gray-600 mb-6">Enter annual amounts in Naira (₦)</p>

              <div className="space-y-4 mb-6">
                {userData.incomeTypes.includes('salary') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Annual Salary</label>
                    <input
                      type="number"
                      value={userData.salaryIncome}
                      onChange={(e) => setUserData({...userData, salaryIncome: e.target.value})}
                      placeholder="₦ 0"
                      className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-amber-500 outline-none"
                    />
                  </div>
                )}
                
                {userData.incomeTypes.includes('freelance') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Annual Freelance Income</label>
                    <input
                      type="number"
                      value={userData.freelanceIncome}
                      onChange={(e) => setUserData({...userData, freelanceIncome: e.target.value})}
                      placeholder="₦ 0"
                      className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-amber-500 outline-none"
                    />
                  </div>
                )}
                
                {userData.incomeTypes.includes('investment') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Annual Investment Income</label>
                    <input
                      type="number"
                      value={userData.investmentIncome}
                      onChange={(e) => setUserData({...userData, investmentIncome: e.target.value})}
                      placeholder="₦ 0"
                      className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-amber-500 outline-none"
                    />
                  </div>
                )}
                
                {userData.incomeTypes.includes('rental') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Annual Rental Income</label>
                    <input
                      type="number"
                      value={userData.rentalIncome}
                      onChange={(e) => setUserData({...userData, rentalIncome: e.target.value})}
                      placeholder="₦ 0"
                      className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-amber-500 outline-none"
                    />
                  </div>
                )}
                
                {userData.incomeTypes.includes('bik') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Annual Benefits-in-Kind Value</label>
                    <input
                      type="number"
                      value={userData.benefitsInKind}
                      onChange={(e) => setUserData({...userData, benefitsInKind: e.target.value})}
                      placeholder="₦ 0"
                      className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-amber-500 outline-none"
                    />
                  </div>
                )}
                
                {userData.customIncomes.length > 0 && (
                  <div className="border-t-2 border-gray-200 pt-4">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Custom Income Sources</p>
                    {userData.customIncomes.map((income, idx) => (
                      <div key={idx} className="mb-3">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {income.name}
                        </label>
                        <input
                          type="number"
                          value={income.amount}
                          onChange={(e) => updateCustomIncomeAmount(idx, e.target.value)}
                          placeholder="₦ 0"
                          className="w-full p-4 border-2 border-cyan-300 rounded-lg focus:border-cyan-500 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setOnboardingStep(2)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-4 rounded-lg font-semibold transition"
                >
                  Back
                </button>
                <button
                  onClick={calculateTax}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Calculator className="w-5 h-5" />
                  Calculate My Tax
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (currentScreen === 'results' && calculationResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-cyan-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-gray-800">Your Tax Summary, {userData.name}</h2>
              <button
                onClick={() => setCurrentScreen('landing')}
                className="text-cyan-600 hover:text-cyan-700 font-medium"
              >
                Back to Home
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border-2 border-green-200">
                <p className="text-sm text-green-700 mb-1">Total Annual Income</p>
                <p className="text-3xl font-bold text-green-800">₦ {calculationResult.totalIncome.toLocaleString()}</p>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg border-2 border-red-200">
                <p className="text-sm text-red-700 mb-1">Total Tax Payable</p>
                <p className="text-3xl font-bold text-red-800">₦ {calculationResult.totalTax.toLocaleString()}</p>
                <p className="text-sm text-red-600 mt-1">₦ {calculationResult.monthlyTax.toLocaleString()} / month</p>
              </div>
              <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-6 rounded-lg border-2 border-cyan-200">
                <p className="text-sm text-cyan-700 mb-1">Monthly Take-Home</p>
                <p className="text-3xl font-bold text-cyan-800">₦ {calculationResult.monthlyTakeHome.toLocaleString()}</p>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4">Income Breakdown</h3>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                {calculationResult.incomeBreakdown.salary > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Salary Income:</span>
                    <span className="font-semibold">₦ {calculationResult.incomeBreakdown.salary.toLocaleString()}</span>
                  </div>
                )}
                {calculationResult.incomeBreakdown.freelance > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Freelance Income:</span>
                    <span className="font-semibold">₦ {calculationResult.incomeBreakdown.freelance.toLocaleString()}</span>
                  </div>
                )}
                {calculationResult.incomeBreakdown.investment > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Investment Income:</span>
                    <span className="font-semibold">₦ {calculationResult.incomeBreakdown.investment.toLocaleString()}</span>
                  </div>
                )}
                {calculationResult.incomeBreakdown.rental > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rental Income:</span>
                    <span className="font-semibold">₦ {calculationResult.incomeBreakdown.rental.toLocaleString()}</span>
                  </div>
                )}
                {calculationResult.incomeBreakdown.bik > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Benefits-in-Kind:</span>
                    <span className="font-semibold">₦ {calculationResult.incomeBreakdown.bik.toLocaleString()}</span>
                  </div>
                )}
                {calculationResult.incomeBreakdown.customIncomes.map((income, idx) => (
                  income.amount > 0 && (
                    <div key={idx} className="flex justify-between">
                      <span className="text-gray-600">{income.name}:</span>
                      <span className="font-semibold">₦ {parseFloat(income.amount).toLocaleString()}</span>
                    </div>
                  )
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4">Deductions & Reliefs</h3>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Pension (8%):</span>
                  <span className="font-semibold">₦ {calculationResult.pensionDeduction.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">NHF (2.5%):</span>
                  <span className="font-semibold">₦ {calculationResult.nhfDeduction.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Consolidated Relief:</span>
                  <span className="font-semibold">₦ {calculationResult.consolidatedRelief.toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-2 border-t-2 border-gray-300">
                  <span className="font-bold">Total Deductions:</span>
                  <span className="font-bold">₦ {calculationResult.totalDeductions.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4">Tax Calculation Breakdown</h3>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between mb-3 pb-3 border-b-2 border-gray-300">
                  <span className="font-semibold">Taxable Income:</span>
                  <span className="font-bold text-lg">₦ {calculationResult.taxableIncome.toLocaleString()}</span>
                </div>
                {calculationResult.breakdownDetails.map((detail, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-600">{detail.bracket} @ {detail.rate}%:</span>
                    <span className="font-semibold">₦ {detail.tax.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-cyan-50 to-amber-50 p-6 rounded-lg border-2 border-cyan-200 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-cyan-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-lg mb-2">Ways to Reduce Your Tax</h4>
                  <ul className="space-y-2 text-gray-700">
                    <li>Consider increasing pension contributions (currently at 8%)</li>
                    <li>Ensure all business expenses are properly documented if you have freelance income</li>
                    <li>Explore tax-efficient investment structures</li>
                    <li>Review your income structure with a tax professional</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex gap-4 flex-wrap">
              <button
                onClick={() => setShowPDFPreview(true)}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition"
              >
                <Eye className="w-5 h-5" />
                Preview Report
              </button>
              <button
                onClick={generatePDFReport}
                className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition"
              >
                <Download className="w-5 h-5" />
                Download PDF
              </button>
              <button
                onClick={() => setCurrentScreen('chat')}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition"
              >
                <MessageSquare className="w-5 h-5" />
                Ask AI Questions
              </button>
              <button
                onClick={() => setShowUpgradeModal(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition"
              >
                <Users className="w-5 h-5" />
                Book HeroPlus Consultation
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-lg shadow-xl text-center">
            <h3 className="text-2xl font-bold mb-3">Want Expert Verification & Filing?</h3>
            <p className="text-lg mb-6">Our HeroPlus advisors can review your tax, optimize deductions, and file for you</p>
            <button
              onClick={() => setShowUpgradeModal(true)}
              className="bg-white text-purple-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition"
            >
              Book 15-Minute Consultation (Free)
            </button>
          </div>
        </div>

        {showPDFPreview && (
          <PDFPreview
            userData={userData}
            calculationResult={calculationResult}
            onClose={() => setShowPDFPreview(false)}
            onDownload={generatePDFReport}
          />
        )}

        {showUpgradeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-8 max-w-md w-full">
              <h3 className="text-2xl font-bold mb-4">Book HeroPlus Consultation</h3>
              <p className="text-gray-600 mb-6">Get personalized tax advice from certified professionals. They will help you:</p>
              <ul className="space-y-2 mb-6 text-gray-700">
                <li>Verify your calculations</li>
                <li>Identify additional deductions</li>
                <li>Optimize your tax structure</li>
                <li>Handle complex filing requirements</li>
              </ul>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold transition"
                >
                  Maybe Later
                </button>
                <button
                  onClick={() => alert('Booking confirmed! Our team will contact you within 24 hours.')}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentScreen === 'chat') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-cyan-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-cyan-500 to-amber-500 p-6 text-white">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold mb-1">AI Tax Assistant</h2>
                  <p className="text-cyan-50">Ask me anything about Nigerian taxes</p>
                </div>
                <button
                  onClick={() => setCurrentScreen('landing')}
                  className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg font-medium transition"
                >
                  Back
                </button>
              </div>
            </div>

            <div className="h-96 overflow-y-auto p-6 bg-gray-50">
              {chatMessages.length === 0 ? (
                <div className="text-center text-gray-500 mt-20">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg mb-2">Start a conversation!</p>
                  <p className="text-sm">Try asking: "What is NHF deduction?" or "How can I reduce my tax?"</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                        msg.type === 'user' 
                          ? 'bg-amber-500 text-white' 
                          : 'bg-white border-2 border-cyan-200 text-gray-800'
                      }`}>
                        <p className="text-sm">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t-2 border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                  placeholder="Type your question..."
                  className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:border-cyan-500 outline-none"
                />
                <button
                  onClick={sendChatMessage}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold transition"
                >
                  Send
                </button>
              </div>
              
              <div className="mt-4 p-4 bg-purple-50 border-2 border-purple-200 rounded-lg">
                <p className="text-sm text-gray-700 mb-2">Need detailed analysis or filing help?</p>
                <button
                  onClick={() => setShowUpgradeModal(true)}
                  className="text-purple-600 hover:text-purple-700 font-semibold text-sm flex items-center gap-1"
                >
                  Connect with HeroPlus Advisor <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {calculationResult && (
            <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-bold mb-3">Your Current Calculation</h3>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Total Income</p>
                  <p className="font-bold">₦ {calculationResult.totalIncome.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Total Tax</p>
                  <p className="font-bold text-red-600">₦ {calculationResult.totalTax.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Take-Home</p>
                  <p className="font-bold text-green-600">₦ {calculationResult.monthlyTakeHome.toLocaleString()}/mo</p>
                </div>
              </div>
              <button
                onClick={() => setCurrentScreen('results')}
                className="mt-4 text-cyan-600 hover:text-cyan-700 font-medium text-sm"
              >
                View Full Report
              </button>
            </div>
          )}
        </div>

        {showUpgradeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-8 max-w-md w-full">
              <h3 className="text-2xl font-bold mb-4">Book HeroPlus Consultation</h3>
              <p className="text-gray-600 mb-6">Get personalized tax advice from certified professionals.</p>
              <ul className="space-y-2 mb-6 text-gray-700">
                <li>Expert tax review and optimization</li>
                <li>Complex filing assistance</li>
                <li>Personalized tax strategies</li>
                <li>Year-round support</li>
              </ul>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold transition"
                >
                  Maybe Later
                </button>
                <button
                  onClick={() => {
                    setShowUpgradeModal(false);
                    alert('Booking confirmed! Our HeroPlus team will contact you within 24 hours.');
                  }}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}