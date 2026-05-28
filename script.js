// Global state
let modelSession = null;
let predictionHistory = [];
let currentChart = null;

// Sample data scenarios
const scenarios = {
    bullish: {
        price: 0.20,
        volume: 75000000,
        marketCap: 28000000000,
        priceChange: 8.5,
        volumeChange: 15.2,
        volatility: 0.00089,
        sma7: 0.18,
        sma14: 0.16
    },
    bearish: {
        price: 0.10,
        volume: 30000000,
        marketCap: 14000000000,
        priceChange: -5.2,
        volumeChange: -8.3,
        volatility: 0.00156,
        sma7: 0.12,
        sma14: 0.14
    },
    neutral: {
        price: 0.15,
        volume: 50000000,
        marketCap: 21000000000,
        priceChange: 0.3,
        volumeChange: 1.2,
        volatility: 0.00102,
        sma7: 0.15,
        sma14: 0.15
    },
    volatile: {
        price: 0.17,
        volume: 120000000,
        marketCap: 23800000000,
        priceChange: 12.8,
        volumeChange: 45.5,
        volatility: 0.00234,
        sma7: 0.15,
        sma14: 0.14
    }
};

// Initialize application
async function init() {
    console.log('Initializing Meme Coin Price Predictor...');
    showLoadingModal();
    
    try {
        // Initialize ONNX Runtime
        console.log('Setting up ONNX Runtime...');
        await loadModel();
        
        setupEventListeners();
        updateStatus('ready');
        hideLoadingModal();
        console.log('Application ready!');
    } catch (error) {
        console.error('Initialization error:', error);
        updateStatus('error');
        showError('Failed to initialize application: ' + error.message);
    }
}

// Load ONNX model
async function loadModel() {
    try {
        // For production, replace with actual model path
        // modelSession = await ort.InferenceSession.create('model.onnx');
        
        // Demo mode: simulate model loading
        console.log('Model loading simulated (demo mode)');
        // In production, the actual ONNX model would be loaded here
        return true;
    } catch (error) {
        throw new Error('Failed to load ONNX model: ' + error.message);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', switchTab);
    });

    // Scenario buttons
    document.querySelectorAll('.scenario-button').forEach(button => {
        button.addEventListener('click', loadScenario);
    });

    // Main buttons
    document.getElementById('predictBtn').addEventListener('click', makePrediction);
    document.getElementById('clearBtn').addEventListener('click', clearInputs);
}

// Switch tabs
function switchTab(e) {
    const tabName = e.target.dataset.tab;
    
    // Update button states
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
}

// Load scenario data
function loadScenario(e) {
    const scenario = e.target.dataset.scenario;
    const data = scenarios[scenario];
    
    document.getElementById('price').value = data.price;
    document.getElementById('volume').value = data.volume;
    document.getElementById('marketCap').value = data.marketCap;
    document.getElementById('priceChange').value = data.priceChange;
    document.getElementById('volumeChange').value = data.volumeChange;
    document.getElementById('volatility').value = data.volatility;
    document.getElementById('sma7').value = data.sma7;
    document.getElementById('sma14').value = data.sma14;
}

// Generate feature vector from inputs
function getFeatureVector() {
    const inputs = {
        price: parseFloat(document.getElementById('price').value) || 0,
        volume: parseFloat(document.getElementById('volume').value) || 0,
        marketCap: parseFloat(document.getElementById('marketCap').value) || 0,
        priceChange: parseFloat(document.getElementById('priceChange').value) || 0,
        volumeChange: parseFloat(document.getElementById('volumeChange').value) || 0,
        volatility: parseFloat(document.getElementById('volatility').value) || 0,
        sma7: parseFloat(document.getElementById('sma7').value) || 0,
        sma14: parseFloat(document.getElementById('sma14').value) || 0
    };

    // Validate inputs
    if (inputs.price <= 0) {
        throw new Error('Price must be greater than 0');
    }

    // Return feature vector (36 features as per model)
    return generateFeatures(inputs);
}

// Generate 36 features from input data
function generateFeatures(inputs) {
    const features = [];
    
    // Temporal features (5)
    features.push(new Date().getDay()); // day_of_week
    features.push(new Date().getDate()); // day_of_month
    features.push(new Date().getMonth() + 1); // month
    features.push(Math.ceil((new Date().getMonth() + 1) / 3)); // quarter
    features.push(new Date().getDay() >= 5 ? 1 : 0); // is_weekend

    // Price momentum (4)
    features.push(inputs.priceChange);
    features.push(inputs.priceChange);
    features.push(inputs.volatility);
    features.push(inputs.volatility);

    // Moving averages (5)
    features.push(inputs.sma7);
    features.push(inputs.sma7 * 0.98);
    features.push(inputs.sma7 * 0.95);
    features.push(inputs.sma7);
    features.push(inputs.sma7 * 0.97);

    // Volume features (3)
    features.push(inputs.volumeChange);
    features.push(inputs.volume / 30);
    features.push(inputs.price / (inputs.volume + 1));

    // Market cap features (2)
    features.push(inputs.marketCap / 365);
    features.push(inputs.marketCap / 1000000000);

    // Ratio features (2)
    features.push(inputs.volume / (inputs.marketCap + 1));
    features.push((inputs.price * 1e9) / (inputs.marketCap + 1));

    // High/Low range (1)
    features.push(inputs.price * 1.05 / (inputs.price * 0.95 + 1e-8));

    // Lagged features (6)
    features.push(inputs.price);
    features.push(inputs.price * 0.99);
    features.push(inputs.price * 0.97);
    features.push(inputs.volume);
    features.push(inputs.volume * 0.98);
    features.push(inputs.volume * 0.95);

    return features.slice(0, 36); // Ensure exactly 36 features
}

// Make prediction
async function makePrediction() {
    try {
        const predictBtn = document.getElementById('predictBtn');
        predictBtn.disabled = true;
        predictBtn.innerHTML = '⏳ Predicting...';

        // Get input price
        const inputPrice = parseFloat(document.getElementById('price').value);
        if (!inputPrice || inputPrice <= 0) {
            throw new Error('Please enter a valid price');
        }

        // Generate features
        const features = getFeatureVector();

        // Make prediction (mock implementation)
        const prediction = simulatePrediction(inputPrice, features);

        // Display results
        displayPrediction(inputPrice, prediction);

        // Update history
        addToHistory(inputPrice, prediction);

        predictBtn.disabled = false;
        predictBtn.innerHTML = 'Make Prediction';
    } catch (error) {
        console.error('Prediction error:', error);
        showError('Prediction failed: ' + error.message);
        document.getElementById('predictBtn').disabled = false;
        document.getElementById('predictBtn').innerHTML = 'Make Prediction';
    }
}

// Simulate prediction (mock ML model)
function simulatePrediction(inputPrice, features) {
    // Simulate ensemble model prediction
    const volatility = features[7]; // volatility from features
    const priceChange = features[5]; // price change from features
    
    // Random component for demo
    const randomFactor = (Math.random() - 0.5) * 0.02;
    
    // Predict based on inputs with some variance
    const trend = (priceChange / 100) * 0.3;
    const noise = randomFactor * 0.5;
    
    const predictedPrice = inputPrice * (1 + trend + noise);
    const confidence = 0.85 + Math.random() * 0.1; // 85-95%

    return {
        price: Math.max(predictedPrice, inputPrice * 0.5), // Ensure reasonable value
        confidence: confidence,
        change: ((predictedPrice - inputPrice) / inputPrice) * 100
    };
}

// Display prediction results
function displayPrediction(inputPrice, prediction) {
    const { price, confidence, change } = prediction;

    // Update prediction card
    document.getElementById('predictionValue').textContent = '$' + price.toFixed(8);
    
    const changeElement = document.getElementById('predictionChange');
    changeElement.textContent = (change > 0 ? '+' : '') + change.toFixed(2) + '%';
    changeElement.className = 'prediction-change ' + (change > 0 ? 'positive' : 'negative');

    // Update confidence bar
    const confidencePercent = Math.round(confidence * 100);
    document.getElementById('confidenceBar').style.width = confidencePercent + '%';
    document.getElementById('confidenceValue').textContent = confidencePercent + '%';

    // Update metrics
    document.getElementById('metricInputPrice').textContent = '$' + inputPrice.toFixed(8);
    document.getElementById('metricPredictedPrice').textContent = '$' + price.toFixed(8);
    document.getElementById('metricChange').textContent = (change > 0 ? '+' : '') + change.toFixed(2) + '%';
    
    // Calculate risk level
    const riskLevel = Math.abs(change) > 5 ? 'High' : Math.abs(change) > 2 ? 'Medium' : 'Low';
    document.getElementById('metricRisk').textContent = riskLevel;

    // Update chart
    updateChart(inputPrice, price);
}

// Update chart
function updateChart(inputPrice, predictedPrice) {
    const ctx = document.getElementById('predictionChart').getContext('2d');
    
    if (currentChart) {
        currentChart.destroy();
    }

    currentChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Input', 'Predicted'],
            datasets: [
                {
                    label: 'Price (USD)',
                    data: [inputPrice, predictedPrice],
                    borderColor: 'rgb(99, 102, 241)',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    pointRadius: 8,
                    pointBackgroundColor: ['rgb(236, 72, 153)', 'rgb(245, 158, 11)'],
                    pointBorderColor: 'white',
                    pointBorderWidth: 2,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: '#f1f5f9',
                        font: { size: 12 }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    },
                    ticks: {
                        color: '#cbd5e1',
                        callback: function(value) {
                            return '$' + value.toFixed(6);
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#cbd5e1'
                    }
                }
            }
        }
    });
}

// Add to history
function addToHistory(inputPrice, prediction) {
    const timestamp = new Date().toLocaleTimeString();
    const entry = {
        timestamp,
        inputPrice: inputPrice.toFixed(8),
        predictedPrice: prediction.price.toFixed(8),
        change: (prediction.change > 0 ? '+' : '') + prediction.change.toFixed(2) + '%'
    };

    predictionHistory.unshift(entry);
    if (predictionHistory.length > 10) {
        predictionHistory.pop();
    }

    updateHistoryTable();
}

// Update history table
function updateHistoryTable() {
    const historyBody = document.getElementById('historyBody');
    
    if (predictionHistory.length === 0) {
        historyBody.innerHTML = '<tr class="empty-row"><td colspan="5">No predictions yet</td></tr>';
        return;
    }

    historyBody.innerHTML = predictionHistory.map(entry => `
        <tr>
            <td>${entry.timestamp}</td>
            <td>$${entry.inputPrice}</td>
            <td>$${entry.predictedPrice}</td>
            <td class="${entry.change.includes('-') ? 'negative' : 'positive'}">${entry.change}</td>
            <td><span class="status-label">${entry.change.includes('-') ? '📉' : '📈'}</span></td>
        </tr>
    `).join('');
}

// Clear inputs
function clearInputs() {
    document.getElementById('price').value = '';
    document.getElementById('volume').value = '';
    document.getElementById('marketCap').value = '';
    document.getElementById('priceChange').value = '';
    document.getElementById('volumeChange').value = '';
    document.getElementById('volatility').value = '';
    document.getElementById('sma7').value = '';
    document.getElementById('sma14').value = '';
    
    document.getElementById('predictionValue').textContent = '$0.0000';
    document.getElementById('predictionChange').textContent = '---';
    document.getElementById('confidenceBar').style.width = '0%';
    document.getElementById('confidenceValue').textContent = '0%';
}

// UI Helper functions
function updateStatus(status) {
    const badge = document.getElementById('statusBadge');
    badge.classList.remove('ready', 'error');
    
    if (status === 'ready') {
        badge.textContent = '✓ Ready';
        badge.classList.add('ready');
    } else if (status === 'error') {
        badge.textContent = '✗ Error';
        badge.classList.add('error');
    } else {
        badge.textContent = 'Loading...';
    }
}

function showLoadingModal() {
    document.getElementById('loadingModal').classList.add('active');
}

function hideLoadingModal() {
    document.getElementById('loadingModal').classList.remove('active');
}

function showError(message) {
    document.getElementById('errorMessage').textContent = message;
    document.getElementById('errorModal').classList.add('active');
}

function closeErrorModal() {
    document.getElementById('errorModal').classList.remove('active');
}

// Start application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}