import { drawDetections } from "./machine-learning/draw.js";
import { initModel, loadLabels, processImage, detect, runDetections } from "./machine-learning/detector.js";
import { 
    startScreenCapture,
    captureFrame
} from "./machine-learning/capture.js";


const buttonStart =
    document.querySelector("#startCapture");

const buttonFrame =
    document.querySelector("#captureFrame");

const video =
    document.querySelector("#screenVideo");

const canvas =
    document.querySelector("#captureCanvas");

const canvasDrawn = 
    document.querySelector("#drawCanvas");

buttonStart.addEventListener(
    "click",
    async () => {

        await startScreenCapture(video);

        console.log(
            "Captura iniciada"
        );
    }
);


buttonFrame.addEventListener(
    "click",
    async () => {

        let frame = captureFrame(
            video,
            canvas
        );

        console.log(
            "Frame capturado"
        );

        let tensor = processImage(frame);

        let output = await detect(tensor);
        let labels = await loadLabels();

        let detections = runDetections(output, labels);

        drawDetections(
            canvasDrawn,
            detections,
            video
        );
    }
);

async function startingApp() {
    console.log('iniciando modelo')

    await initModel()
    await loadLabels()

    console.log('modelo carregado')
}

await startingApp()