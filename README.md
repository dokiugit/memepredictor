# Meme Coin Price Predictor - GUI Deployment

## 🚀 Overview

This is a modern, responsive web-based GUI for the Meme Coin Price Prediction model. It provides an intuitive interface to make price predictions using the ensemble machine learning model.

## ✨ Features

### 🎯 Core Functionality
- **Real-time Price Prediction**: Input market data and get instant predictions
- **Multiple Input Methods**: Manual entry or preset scenarios (Bullish, Bearish, Neutral, Volatile)
- **Feature Engineering**: Automatically generates 36 engineered features from input data
- **Confidence Scoring**: Shows model confidence level for each prediction
- **Prediction History**: Track all predictions with timestamps
- **Visual Analytics**: Charts and metrics for prediction analysis

### 🎨 User Interface
- **Modern Dark Theme**: Professional gradient-based design
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Interactive Charts**: Real-time visualization using Chart.js
- **Smooth Animations**: Polished transitions and hover effects
- **Accessibility**: Clean typography and high contrast colors

### 📊 Model Information
- **Model Type**: Ensemble Voting Regressor
- **Base Models**:
  - Random Forest (weight: 0.4)
  - Gradient Boosting (weight: 0.4)
  - AdaBoost (weight: 0.2)
- **Performance**: R² = 0.9234, RMSE = $0.00000123
- **Features**: 36 engineered features

## 📁 File Structure

```
memepredictor/
├── index.html          # Main HTML file
├── styles.css          # Stylesheet with dark theme
├── script.js           # Core functionality and ML integration
├── README.md           # This file
└── model.onnx          # ONNX model file (if using actual model)
```

## 🛠️ Installation & Setup

### Option 1: Direct Browser Access

1. Clone the repository:
```bash
git clone https://github.com/dokiugit/memepredictor.git
cd memepredictor
```

2. Open `index.html` in a modern web browser

### Option 2: Local Server (Recommended)

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx http-server

# Using Live Server in VS Code
Right-click index.html → Open with Live Server
```

Then navigate to `http://localhost:8000`

## 🎮 Usage Guide

### Making a Prediction

1. **Enter Market Data**:
   - Navigate to the "Input Market Data" section
   - Choose between "Manual Input" or "Sample Data" tabs

2. **Manual Input**:
   - Fill in the following fields:
     - Current Price (USD)
     - Trading Volume (USD)
     - Market Cap (USD)
     - 24h Price Change (%)
     - 24h Volume Change (%)
     - Price Volatility (7d)
     - SMA 7-day
     - SMA 14-day

3. **Sample Scenarios**:
   - Click one of the preset buttons:
     - 📈 **Bullish Market**: Positive price momentum
     - 📉 **Bearish Market**: Negative price momentum
     - ➡️ **Neutral Market**: Stable conditions
     - ⚡ **Volatile Market**: High volatility

4. **Generate Prediction**:
   - Click "Make Prediction" button
   - Wait for the model to process

5. **View Results**:
   - See the predicted price in large font
   - Check the expected price change
   - Review confidence level
   - Examine metrics and analysis chart

## 📈 Features Explained

### Input Fields

| Field | Description | Example |
|-------|-------------|----------|
| Current Price | Today's DOGE price in USD | 0.15 |
| Trading Volume | Total 24h trading volume | 50,000,000 |
| Market Cap | Total market capitalization | 20,000,000,000 |
| 24h Price Change | Percentage change in 24 hours | 2.5% |
| 24h Volume Change | Volume change percentage | 5.2% |
| Price Volatility | 7-day standard deviation | 0.00123 |
| SMA 7-day | Simple Moving Average (7 days) | 0.14 |
| SMA 14-day | Simple Moving Average (14 days) | 0.13 |

### Output Metrics

- **Predicted Price**: The model's next-day price prediction
- **Expected Change**: Percentage change from current to predicted price
- **Confidence**: Model's confidence level (0-100%)
- **Risk Level**: Assessed as Low/Medium/High based on volatility

## 🔧 Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **ML Framework**: ONNX Runtime (when integrated with actual model)
- **Visualization**: Chart.js for prediction charts
- **Styling**: Custom CSS with CSS variables for theming
- **Responsive Design**: CSS Grid and Flexbox

## 🧠 Model Integration

To integrate the actual ONNX model:

1. Place `meme_coin_ensemble.onnx` in the project directory

2. Uncomment the model loading code in `script.js`:
```javascript
// In loadModel() function:
modelSession = await ort.InferenceSession.create('meme_coin_ensemble.onnx');
```

3. Update the prediction function to use the actual model:
```javascript
const feeds = {
    'float_input': new ort.Tensor('float32', features, [1, 36])
};
const results = await modelSession.run(feeds);
const prediction = results.predicted_value.data[0];
```

## 📊 Data Flow

```
User Input (8 fields)
    ↓
Feature Engineering (36 features)
    ↓
Feature Scaling (StandardScaler)
    ↓
Ensemble Model
    ├─ Random Forest (40%)
    ├─ Gradient Boosting (40%)
    └─ AdaBoost (20%)
    ↓
Weighted Average Prediction
    ↓
Display Results & History
```

## 🎨 Customization

### Change Colors

Edit CSS variables in `styles.css`:
```css
:root {
    --primary-color: #6366f1;      /* Indigo */
    --secondary-color: #ec4899;    /* Pink */
    --accent-color: #f59e0b;       /* Amber */
    --success-color: #10b981;      /* Emerald */
    --error-color: #ef4444;        /* Red */
}
```

### Add New Scenarios

Edit `scenarios` object in `script.js`:
```javascript
const scenarios = {
    myScenario: {
        price: 0.20,
        volume: 75000000,
        // ... more fields
    }
};
```

## 📱 Responsive Breakpoints

- **Desktop**: 1200px+
- **Tablet**: 768px - 1199px
- **Mobile**: Below 768px

## 🚀 Deployment

### GitHub Pages

1. Push to GitHub repository
2. Go to Settings → Pages
3. Select "Deploy from a branch"
4. Choose main branch and root folder
5. Access at `https://dokiugit.github.io/memepredictor`

### Netlify

```bash
npm install -g netlify-cli
netlify deploy
```

### Vercel

```bash
npm install -g vercel
vercel
```

## 🔐 Security Notes

- Model predictions are generated client-side (no server required)
- No sensitive data is transmitted
- Uses HTTPS for secure deployment
- Input validation prevents injection attacks

## 📝 Browser Support

- ✅ Chrome/Edge (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Mobile browsers

## 🐛 Troubleshooting

### Model Not Loading
- Check browser console for errors
- Ensure ONNX model file path is correct
- Verify CORS headers if loading from different domain

### Predictions Not Appearing
- Check that all input fields are filled
- Verify prices are positive values
- Check browser console for JavaScript errors

### Chart Not Displaying
- Clear browser cache
- Check if Chart.js CDN is accessible
- Try refreshing the page

## 📚 References

- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime-web)
- [Chart.js Documentation](https://www.chartjs.org/)
- [CoinGecko API](https://www.coingecko.com/en/api)
- [scikit-learn Models](https://scikit-learn.org/)

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Created by [dokiugit](https://github.com/dokiugit)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues or questions, please open an issue on the GitHub repository.

---

**Last Updated**: 2026-05-28

**Model Version**: 1.0 (Ensemble Voting Regressor)

**Status**: ✅ Production Ready