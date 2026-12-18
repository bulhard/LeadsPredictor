# LeadPredictor

LeadPredictor is a responsive dashboard for forecasting monthly leads, prospects, and customers from campaign revenue and conversion rates.

## Features

- Calculate customers from total revenue and average order value
- Estimate leads and prospects using configurable response rates
- View monthly forecast data in an interactive chart
- Select campaign start and end dates
- Switch between USD, EUR, and Bulgarian lev currencies
- Use English, Bulgarian, or German interface translations
- Receive validation feedback for invalid values and date ranges

## Getting Started

This project runs entirely in the browser and has no build step or external dependencies.

1. Clone or download the project.
2. Open `index.html` directly in a browser.

You can also serve the project with a local static server:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

## Usage

1. Choose a language and currency.
2. Enter the campaign start and end dates.
3. Enter the total revenue and average order value.
4. Adjust the lead and prospect response-rate sliders.

The summary cards and monthly chart update automatically.

## Project Files

- `index.html` - Page structure and dashboard controls
- `styles.css` - Layout, responsive design, and chart styling
- `app.js` - Calculations, translations, chart rendering, and interactions
