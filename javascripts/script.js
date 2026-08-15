let currentsong = new Audio;
let songs;
let currFolder;

function SecondsToMinutesSecond(seconds) {
    if (isNaN(seconds || seconds < 0)) {
        return "00";
    }

    const minutes = Math.floor(seconds / 60)
    const remainingseconds = Math.floor(seconds % 60)

    const formattedminutes = String(minutes).padStart(2, "0")
    const formattedseconds = String(remainingseconds).padStart(2, "0")

    return `${formattedminutes}:${formattedseconds}`
}

async function getSongs(folder) {

    currFolder = folder;
    let a = await fetch(`/${folder}/`)
    let response = await a.text();
    // console.log(response);
    let div = document.createElement("div")
    div.innerHTML = response;
    let as = div.getElementsByTagName("a")
    songs = []
    for (let i = 0; i < as.length; i++) {
        const element = as[i];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${folder}/`)[1])
        }
    }

    // adding songs
    let songUL = document.querySelector(".my-playlist").getElementsByTagName("ul")[0]
    songUL.innerHTML = ""
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML + `<li> <img src="/svgs/music.svg" alt="">
                                <div class="info">
                                    <div>${song.replaceAll("%20", " ")}</div>
                                    <div>Fazzal</div>
                                </div>
                                <div class="play-now"> 
                                    <span>Play</span>
                                    <img src="/svgs/play.svg" class="invert">
                                </div> </li>`
    }


    // adding event listner to play song
    Array.from(document.querySelector(".my-playlist").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            console.log(e.querySelector(".info").firstElementChild.innerHTML, "is playing now");
            playMusic(e.querySelector(".info").firstElementChild.innerHTML);
        })
    });

    return songs
}

const playMusic = (track, pause = false) => {
    // let audio = new Audio("/songs/" + track)
    currentsong.src = `/${currFolder}/` + track
    if (!pause) {
        currentsong.play()
        play.src = "/svgs/pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track)
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00"

}

async function displayAlbums() {
    let a = await fetch(`/songs/`)
    let response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a")
    let cardtrack = document.querySelector(".card-track")
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];

        if (e.href.includes("/songs/")) {
            let folder = e.href.split("/").slice(-1)[0];
            // getting metadata of the folder
            let a = await fetch(`/songs/${folder}/info.json`)
            let response = await a.json();
            cardtrack.innerHTML = cardtrack.innerHTML + `<div data-folder="${folder}" class="card">
            <div class="card-play-green-button">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="90" height="24"
                    color="#000000" fill="#1ed670">
                    <circle cx="12" cy="12" r="10" stroke-width="1.5" />
                    <path
                        d="M9.5 11.1998V12.8002C9.5 14.3195 9.5 15.0791 9.95576 15.3862C10.4115 15.6932 11.0348 15.3535 12.2815 14.6741L13.7497 13.8738C15.2499 13.0562 16 12.6474 16 12C16 11.3526 15.2499 10.9438 13.7497 10.1262L12.2815 9.32594C11.0348 8.6465 10.4115 8.30678 9.95576 8.61382C9.5 8.92086 9.5 9.6805 9.5 11.1998Z"
                        fill="currentColor" />
                </svg>
            </div>
            <img src="/songs/${folder}/cover.png" alt="">
            <h3>${response.title}</h3>
            <span>${response.description}</span>
        </div>`
        }
    }

    // load the playlist whenever card is clicked 
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`)
            playMusic(songs[0])
        })
    })
}


async function main() {

    // Getting songs
    await getSongs("songs/ncs")
    // console.log(songs);

    playMusic(songs[0], true)


    // displaying all the albums on the page
    displayAlbums()


    // adding eventlistner to play, pause, previous and next
    play.addEventListener("click", () => {
        if (currentsong.paused) {
            currentsong.play()
            play.src = "/svgs/pause.svg"
        }
        else {
            currentsong.pause()
            play.src = "/svgs/play.svg"
        }
    })

    // add event listner for time update
    currentsong.addEventListener("timeupdate", () => {
        // console.log(currentsong.currentTime, currentsong.duration);
        document.querySelector(".songtime").innerHTML = `${SecondsToMinutesSecond(currentsong.currentTime)}/${SecondsToMinutesSecond(currentsong.duration)}`
        document.querySelector(".circle").style.left = (currentsong.currentTime / currentsong.duration) * 100 + "%";
    })

    // add event listner to seek bar
    document.querySelector(".seekbar").addEventListener("click", (e) => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100
        document.querySelector(".circle").style.left = percent + "%"
        currentsong.currentTime = ((currentsong.duration) * percent) / 100
    })

    // add event listner for hambuger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"
    })

    // add event listner for close button
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-100%"
    })

    // add event listner previous button
    previous.addEventListener("click", () => {
        let index = songs.indexOf(currentsong.src.split("/").slice(-1)[0])
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1])
        }
    })

    // add event listner next button
    next.addEventListener("click", () => {
        let index = songs.indexOf(currentsong.src.split("/").slice(-1)[0])
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1])
        }
    })


    // add event listner to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        currentsong.volume = e.target.value / 100
    })

    // changing mute svg to volume svg by changing volume by range
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("click", () => {
        let volumesvgsrc = document.getElementById("volume-svg")
        if (volumesvgsrc.src = "/svgs/mute.svg") {
            volumesvgsrc.src = "/svgs/volume.svg"
        }
    })


    // addd event listner to turn volume svg to mute svg wehn range reaches to zero
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("click", () => {
        let range = document.querySelector(".range").getElementsByTagName("input")[0].value
        let volumesvgsrc = document.getElementById("volume-svg")
        if (range == 0) {
            volumesvgsrc.src = "/svgs/mute.svg"
        }
    })


    // add event listner to mute by clicking
    document.getElementById("volume-svg").addEventListener("click", () => {
        let volumesvgsrc = document.getElementById("volume-svg")
        const vol = currentsong.volume
        if (currentsong.volume > 0) {
            volumesvgsrc.src = "/svgs/mute.svg"
            currentsong.volume = 0
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0
        }
        else {
            volumesvgsrc.src = "/svgs/volume.svg"
            currentsong.volume = 0.5
            document.querySelector(".range").getElementsByTagName("input")[0].value = 50
        }
    })


    // add event listner to header right div queries
    document.querySelector(".header-right-div-hamburger").addEventListener("click", () => {
        document.querySelector(".header-right-div").style.right = "0"
        document.querySelector(".header-right-div").style.top = "2rem"
    })

    // add event listner to close header right div queries
    document.querySelector(".close-right-div-hamburger").addEventListener("click", () => {
        document.querySelector(".header-right-div").style.right = "-400%"
    })



}
main()   
