var video = document.getElementById("video");
var photosContainer = document.getElementById("photos");
var captureBtn = document.getElementById("capture-btn");
var timerInput = document.getElementById("timer");
var countdownDisplay = document.getElementById("countdown-display");
var flash = document.getElementById("flash");
var beforeSnap = document.getElementById("before-snap");
var afterSnap = document.getElementById("after-snap");

navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
    video.srcObject = stream;
});

function playShutter() {
    var audio = new Audio("camera.mp3");
    audio.play();
}

captureBtn.addEventListener("click", () => {
    let delay = parseInt(timerInput.value) || 1;
    startSequence(delay);
});

function startSequence(delay) {
    captureBtn.disabled = true;
    let photos = [];
    let count = 0;

    let doShoot = () => {
        showCountdown(delay);

        setTimeout(() => {
            takePhoto(photos);
            count++;

            if (count < 3) {
                doShoot();
            } else {
                setTimeout(() => {
                    createStoryGrid(photos);
                    captureBtn.disabled = false;
                    countdownDisplay.textContent = "";
                }, 300);
            }

        }, delay * 2000);
    };

    doShoot();
}


function showCountdown(sec) {
    let timer = sec;
    countdownDisplay.style.display = "block";
    let countdown = setInterval(() => {
        countdownDisplay.textContent = timer <= 0 ? "" : timer;
        if (timer-- <= 0) {
            countdownDisplay.textContent = "";
            clearInterval(countdown);
        }
    }, 1000);
}

function takePhoto(photos) {
    flashEffect();
    playShutter();

    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.scale(-1, 1);
    ctx.drawImage(video, -canvas.width, 0);

    photos.push(canvas);
}

function flashEffect() {
    flash.classList.add("active");
    setTimeout(() => {
        flash.classList.remove("active");
    }, 150);
}

function createStoryGrid(photos) {
    let finalCanvas = document.createElement("canvas");
    let ctx = finalCanvas.getContext("2d");

    beforeSnap.style.display = "none";

    finalCanvas.width = 1080;
    finalCanvas.height = 1920;

    let eachHeight = finalCanvas.height / 3;

    photos.forEach((p, i) => {
        let videoRatio = p.width / p.height;
        let storyRatio = finalCanvas.width / eachHeight;

        let sx, sy, sw, sh;

        if (videoRatio > storyRatio) {
            // Video lebih lebar → crop kiri-kanan
            sh = p.height;
            sw = sh * storyRatio;
            sx = (p.width - sw) / 2;
            sy = 0;
        } else {
            // Video lebih tinggi → crop atas-bawah
            sw = p.width;
            sh = sw / storyRatio;
            sx = 0;
            sy = (p.height - sh) / 2;
        }

        ctx.drawImage(
            p,
            sx, sy, sw, sh,
            0, eachHeight * i, finalCanvas.width, eachHeight
        );
    });

    let dataURL = finalCanvas.toDataURL("image/png");
    addPhotoResult(dataURL);
}


function addPhotoResult(dataURL) {
    var div = document.createElement("div");
    div.classList.add("photo");

    var ttl = document.createElement('h2');
    ttl.textContent = "Taraa jadi!";
    div.appendChild(ttl);


    var img = document.createElement("img");
    img.src = dataURL;
    img.style.width = "200px";
    img.style.height = "auto";
    div.appendChild(img);

    var btnDiv = document.createElement("btnDiv");
    btnDiv.classList.add("btn-div");
    div.appendChild(btnDiv);


    var dl = document.createElement("button");
    dl.textContent = "Download";
    dl.onclick = () => {
        var a = document.createElement("a");
        a.href = dataURL;
        a.download = "IG-Story-Photobooth.png";
        a.click();
    };

    var del = document.createElement("button");
    del.textContent = "Delete";


    del.addEventListener("click", () => {
        div.remove();
        beforeSnap.style.display = "block";
    });


    btnDiv.appendChild(dl);
    btnDiv.appendChild(del);
    photosContainer.appendChild(div);
}
