// PWA用のサービスワーカー登録
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

const apiKeyInput = document.getElementById('apiKey');
const modelSelect = document.getElementById('modelSelect');
const promptInput = document.getElementById('prompt');
const sendBtn = document.getElementById('sendBtn');
const replyDiv = document.getElementById('reply');

// 前回入力したAPIキーを自動で復元する
apiKeyInput.value = localStorage.getItem('openrouter_key') || '';
apiKeyInput.addEventListener('change', () => {
  localStorage.setItem('openrouter_key', apiKeyInput.value.trim());
});

sendBtn.addEventListener('click', async () => {
  const apiKey = apiKeyInput.value.trim();
  const model = modelSelect.value;
  const prompt = promptInput.value.trim();

  if (!apiKey) {
    replyDiv.textContent = 'まずは上の欄にOpenRouterのAPIキーを入力してください。';
    return;
  }
  if (!prompt) return;

  sendBtn.disabled = true;
  replyDiv.textContent = '考え中...';

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    if (data.error) {
      replyDiv.textContent = 'エラー: ' + data.error.message;
    } else {
      replyDiv.textContent = data.choices[0].message.content;
    }
  } catch (err) {
    replyDiv.textContent = '通信エラーが発生しました: ' + err.message;
  } finally {
    sendBtn.disabled = false;
  }
});
