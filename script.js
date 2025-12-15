// =======================
// STATE
// =======================
let stories = [];
let currentStory = null;
let imageIndex = 0;
let imageTimer = null;
let englishVoice = null;

// =======================
// ELEMENTS
// =======================
const listDiv = document.getElementById("story-list");
const titleEl = document.getElementById("story-title");
const imgEl = document.getElementById("story-image");
const textEl = document.getElementById("story-text");
const music = document.getElementById("bg-music");

// =======================
// LOAD ENGLISH VOICE
// =======================
speechSynthesis.onvoiceschanged = () => {
  const voices = speechSynthesis.getVoices();
  englishVoice = voices.find(v => v.lang.startsWith("en"));
};

// =======================
// FETCH STORIES FROM JSON (έξυπνα paths)
// =======================
(async function loadStories() {
  try {
    const res = await fetch("stories.json");
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    stories = await res.json();
    createStoryButtons();
    console.log("Stories loaded successfully:", stories);
  } catch (err) {
    console.error("Error loading stories:", err);
    alert("Failed to load stories.json. Make sure it is in the same folder as index.html");
  }
})();


// =======================
// CREATE STORY BUTTONS
// =======================
function createStoryButtons() {
  listDiv.innerHTML = "";
  stories.forEach(story => {
    const btn = document.createElement("button");
    btn.textContent = story.title;
    btn.onclick = () => selectStory(story);
    listDiv.appendChild(btn);
  });
}

// =======================
// SELECT STORY
// =======================
function selectStory(story) {
  stopAll();
  currentStory = story;
  imageIndex = 0;

  titleEl.textContent = story.title;
  textEl.textContent = currentStory.text;

  imgEl.src = story.images[0];
  music.src = story.music;

  textEl.classList.remove("fade");
  imgEl.classList.remove("fade");
  setTimeout(() => {
    textEl.classList.add("fade");
    imgEl.classList.add("fade");
  }, 50);
}

// =======================
// PLAY STORY
// =======================
document.getElementById("play").onclick = async () => {
  if (!currentStory) {
    alert("Please select a story first!");
    return;
  }

  stopAll();

  const english = await new Promise(resolve => {
    if (englishVoice) return resolve(englishVoice);
    speechSynthesis.onvoiceschanged = () => resolve(speechSynthesis.getVoices().find(v => v.lang.startsWith("en")));
  });

  const paragraphs = currentStory.text.split('\n');
  let index = 0;

  function speakNext() {
    if (index >= paragraphs.length) return;

    const utterance = new SpeechSynthesisUtterance(paragraphs[index]);
    utterance.lang = "en-US";
    if (english) utterance.voice = english;

    utterance.onend = () => {
      index++;
      speakNext();
    };

    speechSynthesis.speak(utterance);
  }

  speakNext();

  // Music
  music.volume = 0.25;
  music.play();

  // Slideshow images
  imageTimer = setInterval(() => {
    imageIndex = (imageIndex + 1) % currentStory.images.length;
    imgEl.classList.remove("fade");
    setTimeout(() => {
      imgEl.src = currentStory.images[imageIndex];
      imgEl.classList.add("fade");
    }, 50);
  }, 5000);
};

// =======================
// STOP
// =======================
document.getElementById("stop").onclick = stopAll;

function stopAll() {
  speechSynthesis.cancel();
  music.pause();
  music.currentTime = 0;
  clearInterval(imageTimer);
}

// =======================
// SNOW
// =======================
function createSnowflake() {
  const snowflake = document.createElement("div");
  snowflake.className = "snowflake";
  snowflake.textContent = "❄";

  snowflake.style.left = Math.random() * window.innerWidth + "px";
  snowflake.style.fontSize = 10 + Math.random() * 20 + "px";
  snowflake.style.opacity = 0.3 + Math.random() * 0.7;

  const duration = 5 + Math.random() * 5;
  snowflake.style.animation = `fall ${duration}s linear infinite`;

  document.body.appendChild(snowflake);

  setTimeout(() => snowflake.remove(), duration * 1000);
}

setInterval(createSnowflake, 300);
