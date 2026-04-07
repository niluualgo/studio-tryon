const personInput = document.getElementById('person-input');
const garmentInput = document.getElementById('garment-input');
const personPreview = document.getElementById('person-preview');
const garmentPreview = document.getElementById('garment-preview');
const generateBtn = document.getElementById('generate-btn');
const resetBtn = document.getElementById('reset-btn');
const downloadBtn = document.getElementById('download-btn');

const loadingContainer = document.getElementById('loading-container');
const loadingText = document.getElementById('loading-text');
const resultContainer = document.getElementById('result-container');
const resultImage = document.getElementById('result-image');
const errorMessage = document.getElementById('error-message');

let personFile = null;
let garmentFile = null;

function handleUpload(inputElement, previewElement, type) {
    inputElement.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            if (type === 'person') personFile = file;
            if (type === 'garment') garmentFile = file;

            previewElement.src = URL.createObjectURL(file);
            previewElement.style.display = 'block';
            inputElement.style.display = 'none';

            resultContainer.style.display = 'none';
            errorMessage.style.display = 'none';

            checkReady();
        }
    });
}

function checkReady() {
    if (personFile && garmentFile) {
        generateBtn.disabled = false;
    }
}

handleUpload(personInput, personPreview, 'person');
handleUpload(garmentInput, garmentPreview, 'garment');

// The Illusion Messages
const aiMessages = [
    "Analyzing body posture...",
    "Mapping 3D garment topology...",
    "Adjusting for fabric physics...",
    "Calculating lighting and shadows...",
    "Finalizing high-res render..."
];

generateBtn.addEventListener('click', () => {
    // Hide buttons/errors, show loading
    document.querySelector('.action-buttons').style.display = 'none';
    errorMessage.style.display = 'none';
    resultContainer.style.display = 'none';
    loadingContainer.style.display = 'block';

    // Random wait time between 10 and 15 seconds
    const waitTime = Math.floor(Math.random() * (15000 - 10000 + 1)) + 10000;

    let messageIndex = 0;
    loadingText.innerText = aiMessages[0];
    const textInterval = setInterval(() => {
        messageIndex++;
        if (messageIndex < aiMessages.length) {
            loadingText.innerText = aiMessages[messageIndex];
        }
    }, waitTime / 5);

    // Call backend after the fake delay
    setTimeout(async () => {
        clearInterval(textInterval);

        const formData = new FormData();
        formData.append('person_image', personFile);
        formData.append('garment_image', garmentFile);

        try {
            const response = await fetch('http://127.0.0.1:5000/generate', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Generation failed');
            }

            resultImage.src = data.generated_image_url;
            resultContainer.style.display = 'block';

        } catch (error) {
            console.error("Error:", error);
            errorMessage.innerText = error.message;
            errorMessage.style.display = 'block';
        } finally {
            document.querySelector('.action-buttons').style.display = 'flex';
            loadingContainer.style.display = 'none';
        }

    }, waitTime);
});

// Reset Logic
resetBtn.addEventListener('click', () => {
    personFile = null;
    garmentFile = null;

    personInput.value = '';
    garmentInput.value = '';

    personPreview.style.display = 'none';
    garmentPreview.style.display = 'none';
    personInput.style.display = 'block';
    garmentInput.style.display = 'block';

    resultContainer.style.display = 'none';
    errorMessage.style.display = 'none';
    loadingContainer.style.display = 'none';

    generateBtn.disabled = true;
});

// Download Logic
downloadBtn.addEventListener('click', async () => {
    const imageUrl = resultImage.src;
    try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();

        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = downloadUrl;

        a.download = 'studio-tryon-result.jpg';

        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        a.remove();

    } catch (error) {
        console.error("Failed to download image", error);
        alert("Could not save the image. Please try right-clicking it instead.");
    }
});