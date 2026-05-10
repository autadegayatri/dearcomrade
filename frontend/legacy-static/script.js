function handleUnauthorized(response) {
    if (response.status === 401) {
        window.location = 'login.html';
        throw new Error('Unauthorized');
    }
    return response;
}

document.getElementById('sendBtn').addEventListener('click', () => {
    const message = document.getElementById('userMessage').value.trim();
    if (!message) return;

    fetch('http://127.0.0.1:5000/analyze', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message })
    })
    .then(handleUnauthorized)
    .then(res => res.json())
    .then(data => {
        const resultDiv = document.getElementById('result');
        resultDiv.innerHTML = `
            <p><strong>Sentiment:</strong> ${data.sentiment} (${(data.score*100).toFixed(1)}%)</p>
            <p><strong>Risk Level:</strong> ${data.risk_level}</p>
            <p><strong>Burnout Risk:</strong> ${data.burnout_risk}</p>
            <p><strong>Recommendation:</strong> ${data.recommendation}</p>
            ${data.alert_message ? `<p><strong>Alert:</strong> ${data.alert_message}</p>` : ''}
        `;
        // friendly follow-up comment
        if (data.risk_level === 'Red') {
            resultDiv.innerHTML += `<p style="color:#e74c3c;">Please seek help or talk to someone you trust.</p>`;
        }
    })
    .catch(err => {
        if (err.message !== 'Unauthorized') {
            console.error(err);
            alert('Error communicating with server');
        }
    });
});
