document.getElementById('prediction-form').addEventListener('submit', async function(e) {
    e.preventDefault();

    const form = this;
    const btn = document.getElementById('submit-btn');
    const btnText = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.loader');
    const resultContainer = document.getElementById('result-container');
    const errorContainer = document.getElementById('error-container');
    const scoreDisplay = document.getElementById('predicted-score');

    // UI State: Loading
    btnText.classList.add('hidden');
    loader.classList.remove('hidden');
    btn.disabled = true;
    resultContainer.classList.add('hidden');
    errorContainer.classList.add('hidden');

    // Gather data
    const data = {
        batting_team: document.getElementById('batting_team').value,
        bowling_team: document.getElementById('bowling_team').value,
        runs: parseInt(document.getElementById('runs').value),
        wickets: parseInt(document.getElementById('wickets').value),
        overs: parseFloat(document.getElementById('overs').value),
        runs_last_5: parseInt(document.getElementById('runs_last_5').value),
        wickets_last_5: parseInt(document.getElementById('wickets_last_5').value)
    };

    // Validation
    if (!data.batting_team || !data.bowling_team) {
        showError("Please select both batting and bowling teams.");
        resetButton();
        return;
    }

    if (data.batting_team === data.bowling_team) {
        showError("Batting and Bowling teams cannot be the same.");
        resetButton();
        return;
    }

    if (data.overs < 5.0) {
        showError("Overs must be greater than or equal to 5.0");
        resetButton();
        return;
    }

    try {
        const response = await fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            let errorMessage = `Server Error: ${response.status}`;
            try {
                const errorData = await response.json();
                errorMessage = errorData.detail || errorMessage;
            } catch (e) {
                // If parsing fails, just use the status code message
            }
            throw new Error(errorMessage);
        }

        const result = await response.json();
        
        // Show result smoothly
        setTimeout(() => {
            scoreDisplay.textContent = result.predicted_score;
            resultContainer.classList.remove('hidden');
            resetButton();
            
            // Trigger animation on score container
            resultContainer.style.animation = 'none';
            resultContainer.offsetHeight; // trigger reflow
            resultContainer.style.animation = null; 
        }, 500); // Artificial delay for smooth UX
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message === "Failed to fetch" ? "Cannot connect to server. Is the FastAPI backend running on port 8000?" : error.message);
        resetButton();
    }

    function resetButton() {
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
        btn.disabled = false;
    }

    function showError(message) {
        errorContainer.textContent = message;
        errorContainer.classList.remove('hidden');
    }
});
