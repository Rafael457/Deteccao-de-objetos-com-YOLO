export function drawDetections(
    canvas,
    detections,
    video
) {

    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Primeiro coloca o frame capturado no canvas
    ctx.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.strokeStyle = "red";
    ctx.fillStyle = "black";
    ctx.lineWidth = 3;
    ctx.font = "20px Arial";


    detections.forEach(det => {

        const [
            xmin,
            ymin,
            xmax,
            ymax
        ] = det.box;


        const x = xmin * canvas.width;
        const y = ymin * canvas.height;


        const width =
            (xmax - xmin) * canvas.width;


        const height =
            (ymax - ymin) * canvas.height;


        ctx.strokeRect(
            x,
            y,
            width,
            height
        );


        ctx.fillText(
            `${det.class} ${(det.score * 100).toFixed(1)}%`,
            x,
            y - 5
        );

    });
}