/* =====================================================
   ASCII FACE
   Browser-only video → ASCII converter
===================================================== */


const video =
    document.getElementById("video");


const canvas =
    document.getElementById("asciiCanvas");


const ctx =
    canvas.getContext("2d");


const playBtn =
    document.getElementById("playBtn");


const pauseBtn =
    document.getElementById("pauseBtn");


const restartBtn =
    document.getElementById("restartBtn");


const fullscreenBtn =
    document.getElementById("fullscreenBtn");


const videoInput =
    document.getElementById("videoInput");


const fileName =
    document.getElementById("fileName");


const resolution =
    document.getElementById("resolution");


const resolutionValue =
    document.getElementById("resolutionValue");


const startMessage =
    document.getElementById("startMessage");


const styleButtons =
    document.querySelectorAll(".style-btn");



/* =====================================================
   SETTINGS
===================================================== */


let ASCII_COLOR = "#ffffff";


let COLUMNS =
    Number(resolution.value);


const CHAR_WIDTH = 8;

const CHAR_HEIGHT = 12;


let rows = 80;


let animationStarted = false;


let currentVideoURL = null;



/* =====================================================
   ASCII CHARACTER SET
===================================================== */


const chars =
    " .,:;irsXA253hMHGS#9B&@";



/* =====================================================
   TEMPORARY CANVAS
===================================================== */


const tempCanvas =
    document.createElement("canvas");


const tempCtx =
    tempCanvas.getContext("2d");



/* =====================================================
   SETUP CANVAS
===================================================== */


function setupCanvas() {

    if (
        !video.videoWidth ||
        !video.videoHeight
    ) {
        return;
    }


    /*
       Calculate portrait ASCII height.

       9:16 is the target mobile frame.
    */

    rows =
        Math.floor(
            COLUMNS *
            (16 / 9) *
            0.48
        );


    /*
       Main canvas
    */

    canvas.width =
        COLUMNS * CHAR_WIDTH;


    canvas.height =
        rows * CHAR_HEIGHT;


    /*
       Temporary pixel canvas
    */

    tempCanvas.width =
        COLUMNS;


    tempCanvas.height =
        rows;


    /*
       ASCII font
    */

    ctx.font =
        `${CHAR_HEIGHT}px "Courier New", monospace`;


    ctx.textBaseline =
        "top";
}



/* =====================================================
   DRAW ASCII FRAME
===================================================== */


function renderASCII() {

    /*
       Only process when video
       has actually started.
    */

    if (
        !video.paused &&
        !video.ended &&
        video.readyState >= 2
    ) {

        const videoWidth =
            video.videoWidth;


        const videoHeight =
            video.videoHeight;


        /*
           9:16 portrait crop
        */

        const cropWidth =
            videoHeight * (9 / 16);


        /*
           Center crop.

           This puts the subject near
           the center of the frame.
        */

        let cropX =
            (videoWidth - cropWidth) / 2;


        /*
           Prevent invalid crop
        */

        if (cropX < 0) {
            cropX = 0;
        }


        /*
           Draw cropped video
           into temporary canvas.
        */

        tempCtx.drawImage(

            video,

            cropX,
            0,

            cropWidth,
            videoHeight,

            0,
            0,

            COLUMNS,
            rows
        );


        /*
           Read video pixels
        */

        const imageData =
            tempCtx.getImageData(
                0,
                0,
                COLUMNS,
                rows
            );


        const pixels =
            imageData.data;


        /*
           Clear ASCII screen
        */

        ctx.fillStyle =
            "#000000";


        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );


        /*
           Set ASCII color
        */

        ctx.fillStyle =
            ASCII_COLOR;


        let pixelIndex = 0;


        /*
           Convert every pixel
           into a character.
        */

        for (
            let y = 0;
            y < rows;
            y++
        ) {

            for (
                let x = 0;
                x < COLUMNS;
                x++
            ) {

                const r =
                    pixels[pixelIndex];


                const g =
                    pixels[pixelIndex + 1];


                const b =
                    pixels[pixelIndex + 2];


                /*
                   RGB → brightness
                */

                const brightness =
                    0.299 * r +
                    0.587 * g +
                    0.114 * b;


                /*
                   Brightness →
                   ASCII character
                */

                const charIndex =
                    Math.floor(
                        (brightness / 255) *
                        (chars.length - 1)
                    );


                const character =
                    chars[charIndex];


                /*
                   Draw ASCII character
                */

                ctx.fillText(

                    character,

                    x * CHAR_WIDTH,

                    y * CHAR_HEIGHT

                );


                pixelIndex += 4;
            }
        }
    }


    /*
       Continue animation
    */

    requestAnimationFrame(
        renderASCII
    );
}



/* =====================================================
   START ASCII RENDERER
===================================================== */


function startRenderer() {

    if (!animationStarted) {

        animationStarted = true;

        requestAnimationFrame(
            renderASCII
        );
    }
}



/* =====================================================
   PLAY
===================================================== */


playBtn.addEventListener(
    "click",
    async () => {

        if (!video.src) {

            alert(
                "Please choose a video first."
            );

            return;
        }


        try {

            await video.play();

            startMessage.style.display =
                "none";

            startRenderer();

        } catch (error) {

            console.error(
                "Play error:",
                error
            );
        }
    }
);



/* =====================================================
   PAUSE
===================================================== */


pauseBtn.addEventListener(
    "click",
    () => {

        video.pause();

    }
);



/* =====================================================
   RESTART
===================================================== */


restartBtn.addEventListener(
    "click",
    async () => {

        if (!video.src) {

            alert(
                "Please choose a video first."
            );

            return;
        }


        video.currentTime = 0;


        try {

            await video.play();

            startMessage.style.display =
                "none";

            startRenderer();

        } catch (error) {

            console.error(
                "Restart error:",
                error
            );
        }
    }
);



/* =====================================================
   FULLSCREEN
===================================================== */


fullscreenBtn.addEventListener(
    "click",
    async () => {

        const frame =
            document.querySelector(
                ".ascii-frame"
            );


        try {

            if (
                !document.fullscreenElement
            ) {

                await frame.requestFullscreen();

            } else {

                await document.exitFullscreen();

            }

        } catch (error) {

            console.error(
                "Fullscreen error:",
                error
            );
        }
    }
);



/* =====================================================
   VIDEO UPLOAD
===================================================== */


videoInput.addEventListener(
    "change",
    () => {

        const file =
            videoInput.files[0];


        if (!file) {
            return;
        }


        /*
           Release previous
           temporary video URL.
        */

        if (currentVideoURL) {

            URL.revokeObjectURL(
                currentVideoURL
            );
        }


        /*
           Create a local browser URL.
        */

        currentVideoURL =
            URL.createObjectURL(file);


        /*
           Put selected video
           into the hidden video element.
        */

        video.src =
            currentVideoURL;


        video.load();


        /*
           Show filename.
        */

        fileName.textContent =
            file.name;


        /*
           Hide starting message.
        */

        startMessage.style.display =
            "none";


        /*
           When metadata is available,
           calculate the canvas.
        */

        video.addEventListener(
            "loadedmetadata",
            () => {

                setupCanvas();

            },
            {
                once: true
            }
        );


        /*
           Automatically start.
        */

        video.play()
            .then(() => {

                startRenderer();

            })
            .catch((error) => {

                console.error(
                    "Video playback error:",
                    error
                );

            });
    }
);



/* =====================================================
   RESOLUTION
===================================================== */


resolution.addEventListener(
    "input",
    () => {

        COLUMNS =
            Number(
                resolution.value
            );


        resolutionValue.textContent =
            COLUMNS;


        setupCanvas();
    }
);



/* =====================================================
   ASCII COLOR
===================================================== */


styleButtons.forEach(
    (button) => {

        button.addEventListener(
            "click",
            () => {

                /*
                   Remove active state
                */

                styleButtons.forEach(
                    (btn) => {

                        btn.classList.remove(
                            "active"
                        );

                    }
                );


                /*
                   Add active state
                */

                button.classList.add(
                    "active"
                );


                /*
                   Change ASCII color
                */

                ASCII_COLOR =
                    button.dataset.color;

            }
        );
    }
);



/* =====================================================
   VIDEO READY
===================================================== */


video.addEventListener(
    "loadedmetadata",
    () => {

        setupCanvas();

    }
);



/* =====================================================
   CLEAN UP VIDEO URL
===================================================== */


window.addEventListener(
    "beforeunload",
    () => {

        if (currentVideoURL) {

            URL.revokeObjectURL(
                currentVideoURL
            );

        }
    }
);