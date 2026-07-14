# Web Screen Recorder

A simple, browser-based screen and audio recording web application built with HTML, CSS, and vanilla JavaScript using the `MediaRecorder` API. 

##  Features

- **Screen Capture**: Records your entire screen, a specific window, or a specific browser tab.
- **Audio Capture**: Captures your microphone/voice along with the screen.
- **Live Preview**: Shows a real-time preview of the screen and audio you are about to record.
- **Recording Controls**: Play, Pause, Resume, and Stop controls available.
- **Auto-Download**: Once recording is stopped, the final video is automatically downloaded in `.webm` format.

## Technologies Used

- **HTML5**: For the basic structure and video playback elements.
- **CSS3**: For styling and interactive buttons.
- **JavaScript**: For capturing the media streams and recording logic.
- **WebRTC (MediaDevices & MediaRecorder API)**: Core APIs for accessing screen/microphone and recording the streams.

## How to Run Locally

You can run this project locally without any complex build steps.

**Option 1: Direct Open**
1. Open the project folder.
2. Double click the `index.html` file to open it in your browser (Chrome or Edge recommended).

**Option 2: Local Server (Recommended)**
If you use VS Code, install the "Live Server" extension, right click `index.html`, and select "Open with Live Server". 
Alternatively, use Node.js and run `npx serve .` in the project directory.

## Important Note About Video Playback

By default, the screen recordings are saved as **`.webm`** files. 

- The default video players on Windows (like "Movies & TV" or "Windows Media Player") **may not support** playing `.webm` files directly.
- **To play the downloaded video**:
  1. Simply **drag and drop** the downloaded video file into a Google Chrome or Microsoft Edge browser window.
  2. Or, use a universal media player like **VLC Media Player**.
