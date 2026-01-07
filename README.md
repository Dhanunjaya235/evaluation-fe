# English Evaluation Frontend

A modern React application for evaluating English speech performance with detailed analytics, visualizations, and PDF export capabilities.

## Features

- 🎤 **Audio/Video Upload**: Support for MP3 and MP4 files
- 📊 **Comprehensive Evaluation**: 8 criteria analysis including clarity, tone, engagement, structure, accuracy, persuasion, language quality, and speech patterns
- 📈 **Interactive Visualizations**: Radar charts, bar charts, and doughnut charts for performance metrics
- 📄 **PDF Export**: Download complete evaluation reports as PDF
- 🎨 **Modern UI**: Built with Tailwind CSS v4 and React 19
- ⚡ **Fast Performance**: Powered by Vite

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS v4** - Styling
- **Axios** - HTTP client
- **jsPDF & html2canvas** - PDF generation
- **Lucide React** - Icons

## Prerequisites

- Node.js 18+ and npm

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd evaluation-fe
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory by copying the example:

```bash
cp .env.example .env
```

Then update the `.env` file with your API base URL:

```env
VITE_API_BASE_URL=http://localhost:8500/api/v1
```

> **Note**: The `.env.example` file is provided as a template. Make sure to configure your actual API endpoint in the `.env` file.

### 4. Run the development server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 5. Build for production

```bash
npm run build
```

The production build will be created in the `dist` directory.

### 6. Preview production build

```bash
npm run preview
```

## Project Structure

```
evaluation-fe/
├── src/
│   ├── components/          # React components
│   │   ├── EvaluationReportV4.tsx  # Main report component
│   │   ├── PrintView.tsx           # PDF print view
│   │   ├── Sidebar.tsx             # Navigation sidebar
│   │   └── UploadScreen.tsx        # File upload interface
│   ├── pages/               # Page components
│   ├── services/            # API services
│   │   └── api.ts          # API client
│   ├── types/              # TypeScript type definitions
│   │   └── evaluation.ts   # Evaluation data types
│   ├── utils/              # Utility functions
│   ├── App.tsx             # Root component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
├── .env.example           # Environment variables template
└── package.json           # Dependencies and scripts
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## API Integration

The application expects a backend API with the following endpoint:

**POST** `/evaluations/report`

**Request:**
- `Content-Type: multipart/form-data`
- `file`: Audio/video file (MP3/MP4)
- `language_code`: "eng"
- `diarize`: "true"
- `tag_audio_events`: "true"

**Response:**
```json
{
  "evaluation_id": "uuid",
  "report_id": "uuid",
  "transcription": "string",
  "report": {
    "overall_score": 72,
    "overall_band": "Good",
    "summary": "string",
    "criteria": {
      "clarity_understandability": { "score": 85, "band": "Excellent", "notes": "..." },
      "tone_style": { "score": 60, "band": "Good", "notes": "..." },
      // ... 6 more criteria
    },
    "strengths": ["string"],
    "improvement_areas": ["string"],
    "action_plan": [
      {
        "focus": "string",
        "what_to_improve": "string",
        "why_it_matters": "string",
        "how_to_improve": "string"
      }
    ]
  }
}
```

## Features in Detail

### Evaluation Report

The evaluation report includes 4 main sections:

1. **Overview**: Summary with overall score gauge and radar chart
2. **Detailed Scores**: Individual metrics with progress bars and comparative bar chart
3. **Analysis**: Key strengths and areas for improvement with score distribution
4. **Action Plan**: Step-by-step improvement recommendations

### PDF Export

- Click the "Download PDF" button to export the complete report
- All 4 sections are included in a single, well-formatted PDF
- Charts and visualizations are preserved
- File naming: `Evaluation_Report_{score}.pdf`

## Troubleshooting

### PDF Generation Issues

If you encounter color-related errors during PDF generation, ensure you're using the latest version which includes the `PrintView` component with inline styles.

### API Connection Issues

1. Verify your `.env` file has the correct `VITE_API_BASE_URL`
2. Ensure the backend API is running
3. Check CORS settings on the backend

