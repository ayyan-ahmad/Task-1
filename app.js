// 1. Selecting DOM Elements (Accessing HTML elements)
const previewVideo = document.getElementById('preview');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resumeBtn = document.getElementById('resume-btn');
const stopBtn = document.getElementById('stop-btn');
const statusBadge = document.getElementById('status-badge');

// 2. Global Variables to hold recording states and streams
let screenStream = null;
let voiceStream = null;
let combinedStream = null;

// 3. Function to Capture Screen and Audio
async function startCapture() {
    try {
        statusBadge.textContent = "Requesting Permissions...";
        statusBadge.style.color = "#ff9f43";

        // A. Screen Capture: Requesting permission from the user to share their screen
        screenStream = await navigator.mediaDevices.getDisplayMedia({
            video: {
                displaySurface: "monitor" // Options: monitor, window, or tab
            },
            audio: true // Captures system audio if supported and selected by the user
        });

        // B. Audio Capture: Requesting permission to access the microphone
        voiceStream = await navigator.mediaDevices.getUserMedia({
            audio: {
                echoCancellation: true,
                noiseSuppression: true
            }
        });

        // C. Combining Streams: Merging the screen video track and microphone audio track
        const tracks = [
            ...screenStream.getVideoTracks(), // Extracting the screen video track
            ...voiceStream.getAudioTracks()   // Extracting the microphone audio track
        ];

        // Creating a new combined MediaStream object
        combinedStream = new MediaStream(tracks);

        // D. Preview: Assigning the live combined stream to the HTML video player
        previewVideo.srcObject = combinedStream;
        
        // Updating Status and Toggling Buttons
        statusBadge.textContent = "Streaming Preview";
        statusBadge.style.color = "#28c76f";
        
        // Managing button interaction states
        startBtn.disabled = true;
        stopBtn.disabled = false;
        pauseBtn.disabled = false;

        console.log("Screen and Voice streams successfully combined!");

        // Triggering Phase 3 recording setup
        setupMediaRecorder();

    } catch (error) {
        console.error("Error capturing media streams:", error);
        statusBadge.textContent = "Permission Denied / Error";
        statusBadge.style.color = "#ea5455";
        alert("Permission denied or an error occurred while accessing screen/mic.");
    }
}

// 4. Attaching a click event listener to the Start Button
startBtn.addEventListener('click', startCapture);

// 5. Additional Global Variables for Recording State
let mediaRecorder = null; // Holds the MediaRecorder instance
let recordedChunks = [];  // Array to temporarily store data packets of the video

// 6. Function to Initialize and Start the MediaRecorder
function setupMediaRecorder() {
    recordedChunks = []; // Clear previous recording data if any

    // Initialize MediaRecorder with the combined (Screen + Mic) stream
    // Using standard WebM format with VP9 video codec for good compression
    mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm'
    });

    // Event: Triggers continuously when video/audio data chunks become available
    mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
            recordedChunks.push(event.data); // Save the chunk to our array
        }
    };

    // Event: Triggers when the user stops the recording completely
    mediaRecorder.onstop = () => {
        statusBadge.textContent = "Recording Stopped";
        statusBadge.style.color = "#ea5455";
        
        // Update button states back to default configuration
        startBtn.disabled = false;
        stopBtn.disabled = true;
        pauseBtn.disabled = true;
        resumeBtn.disabled = true;

        console.log("Recording stopped. Total data chunks collected:", recordedChunks.length);
        
        // This function will handle the file compilation and automatic download in Phase 4
        handleDownload(); 
    };

    // Start recording and capture data chunks every 1 second (1000 milliseconds)
    mediaRecorder.start(1000); 
    
    statusBadge.textContent = "🔴 Recording Live";
    statusBadge.style.color = "#ea5455";
}

// 7. Event Listeners for Recording Control Buttons

// Click listener to Pause the active recording
pauseBtn.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.pause();
        statusBadge.textContent = "⏸️ Recording Paused";
        statusBadge.style.color = "#ff9f43";
        
        pauseBtn.disabled = true;
        resumeBtn.disabled = false;
    }
});

// Click listener to Resume a paused recording
resumeBtn.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state === "paused") {
        mediaRecorder.resume();
        statusBadge.textContent = "🔴 Recording Live";
        statusBadge.style.color = "#ea5455";
        
        pauseBtn.disabled = false;
        resumeBtn.disabled = true;
    }
});

// Click listener to Stop recording and release system hardware
stopBtn.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop(); // Triggers the onstop event defined above
        
        // Stop all active tracks (screen share and mic) to switch off browser recording indicators
        combinedStream.getTracks().forEach(track => track.stop());
        previewVideo.srcObject = null; // Remove the stream from the preview window
    }
});

// 8. Function to Compile Data Chunks and Trigger Download
function handleDownload() {
    // Check if we actually have recorded data to download
    if (recordedChunks.length === 0) {
        console.warn("No recorded data available to download.");
        return;
    }

    // Create a Blob (Binary Large Object) from the recorded data chunks
    // Specifying the standard WebM video format container
    const blob = new Blob(recordedChunks, {
        type: 'video/webm'
    });

    // Generate a temporary unique URL pointing directly to the video blob data
    const downloadUrl = URL.createObjectURL(blob);

    // Dynamically create a hidden anchor (<a>) element in memory
    const downloadLink = document.createElement('a');
    downloadLink.href = downloadUrl;
    
    // Set the default filename for the downloaded video file
    downloadLink.download = 'screen-recording.webm';

    // Append the link to the document body to make it actionable in the DOM
    document.body.appendChild(downloadLink);

    // Programmatically trigger a click event on the link to start the download
    downloadLink.click();

    // Clean up: Remove the link from the document and revoke the temporary blob URL
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadUrl);
    
    console.log("WebM video file successfully generated and downloaded!");
}