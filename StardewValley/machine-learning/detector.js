import * as tf from "@tensorflow/tfjs";

const MODEL_PATH = `./yolov5n_web_model/model.json`;
const LABELS_PATH = `./yolov5n_web_model/labels.json`;
const INPUT_MODEL_DIMENTIONS = 640;
const CLASS_THRESHOLD = 0;

let model = null;
let loadingPromise = null;
let labels = null

export async function detect(input) {
    try{
        const output = await model.executeAsync(input);
        input.dispose();

        // Assume que as 3 primeiras saídas são:
        // caixas (boxes), pontuações (scores) e classes

        const [boxes, scores, classes] = output.slice(0, 3)
        const [boxesData, scoresData, classesData] = await Promise.all(
            [
                boxes.data(),
                scores.data(),
                classes.data(),
            ]
        )

        output.forEach(t => t.dispose())

        console.log('boxesData', boxesData)
        console.log('scoresData', scoresData)
        console.log('classesData', classesData)

        return {
            boxes: boxesData,
            scores: scoresData,
            classes: classesData
        }
    }
    catch (error){
        console.error('Erro na detecção:', error);
        input.dispose();
    }
}

export function processImage(input) {
    return tf.tidy(() => {
        const image = tf.browser.fromPixels(input);

        return tf.image
            .resizeBilinear(image, [INPUT_MODEL_DIMENTIONS, INPUT_MODEL_DIMENTIONS])
            .div(255)
            .expandDims(0)
    })
}


export async function loadLabels (){
    if(labels){
        return labels
    }

    labels = await (await fetch(LABELS_PATH)).json()

    return labels
}

async function warmup(model) {
    const input = tf.zeros(model.inputs[0].shape, "float32");

    const output = await model.executeAsync(input);

    tf.dispose([input, output]);
}

export async function initModel() {
    if (model) {
        return model;
    }

    // Evita que duas chamadas simultâneas carreguem o modelo duas vezes
    if (loadingPromise) {
        return loadingPromise;
    }

    loadingPromise = (async () => {
        model = await tf.loadGraphModel(MODEL_PATH);

        await warmup(model);

        return model;
    })();

    return loadingPromise;
}

export function getModel() {
    if (!model) {
        throw new Error("O modelo ainda não foi inicializado.");
    }

    return model;
}

export function runDetections (result, labels) {
    let detections = [];

    for (let i = 0; i < result.scores.length; i++) {

        const score = result.scores[i];
        if (score <= CLASS_THRESHOLD) {
            continue;
        }

        detections.push({
            box: [
                result.boxes[i*4],
                result.boxes[i*4+1],
                result.boxes[i*4+2],
                result.boxes[i*4+3]
            ],
            score,
            classId: result.classes[i],
            class: labels[result.classes[i]]
        });
    }

    return detections;
}