# HERO TAX ASSIST™

A modern, AI-powered Nigerian tax calculator for the 2026 tax year.

## 🎯 Features

- **Multi-Income Support**: Salary, freelance, investments, rental, benefits-in-kind, and custom sources
- **Progressive Tax Calculation**: Accurate 2026 NTA tax brackets
- **AI Tax Assistant**: Context-aware chat for tax questions
- **Detailed Reports**: Comprehensive tax breakdowns with recommendations
- **HeroPlus Integration**: Upgrade prompts for professional consultation
- **Mobile-First Design**: Responsive on all devices

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open browser to http://localhost:3000
```

### Production Build

```bash
# Create production build
npm run build

# Start production server
npm start
```

## 📦 Tech Stack

- **Framework**: Next.js 14
- **UI**: React 18 + Tailwind CSS
- **Icons**: Lucide React
- **Deployment**: Vercel

## 🏗️ Project Structure

```
hero-tax-assist/
├── pages/
│   ├── _app.js          # App wrapper
│   └── index.js         # Main tax calculator component
├── styles/
│   └── globals.css      # Global styles + Tailwind
├── public/              # Static assets
├── package.json         # Dependencies
└── next.config.js       # Next.js configuration
```

## 💰 Tax Calculation Logic

### 2026 Nigerian Tax Brackets

| Income Range | Tax Rate |
|--------------|----------|
| First ₦300,000 | 7% |
| Next ₦300,000 | 11% |
| Next ₦500,000 | 15% |
| Next ₦500,000 | 19% |
| Next ₦1,600,000 | 21% |
| Above ₦3,200,000 | 24% |

### Deductions

- **Pension**: 8% of salary
- **NHF**: 2.5% of salary (capped at ₦200,000)
- **Consolidated Relief**: Higher of (₦200,000 + 20% of gross income) or (₦200,000 + 1% of gross income)

## 🎨 Customization

### Colors

Edit `tailwind.config.js` to change brand colors:

```javascript
colors: {
  amber: { /* Primary brand color */ },
  cyan: { /* Secondary brand color */ }
}
```

### Tax Brackets

Edit the `taxBrackets` array in `pages/index.js` to update tax rates.

## 📝 Environment Variables

Create `.env.local` for any API keys (future integrations):

```
NEXT_PUBLIC_API_URL=your_api_url
```

## 🐛 Known Issues

- PDF generation is currently placeholder (alert dialog)
- AI responses are simulated (ready for GPT API integration)
- Admin dashboard not yet implemented

## 🔮 Roadmap

- [ ] Real PDF generation with charts
- [ ] GPT API integration for AI chat
- [ ] Admin dashboard
- [ ] Multi-country support
- [ ] User authentication
- [ ] Saved calculations
- [ ] Email reports

## 📄 License

Proprietary - HeroPlus Tax Services

## 👥 Support

For issues or questions, contact: support@heroplus.com

---

**Version**: 1.0.0 (MVP)  
**Last Updated**: November 2025