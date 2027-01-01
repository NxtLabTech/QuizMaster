const message = document.getElementById("message");
const saved = sessionStorage.getItem("result");

if (saved === null) {
    message.textContent = "No result found. Take a quiz first.";
} else {
    const result = JSON.parse(saved);
    document.getElementById("result-name").textContent = "Well done, " + result.player_name;
    document.getElementById("result-score").textContent =
        "You scored " + result.score + " out of " + result.total_questions;
    document.getElementById("result-correct").textContent = "Correct answers: " + result.correct;
    document.getElementById("result-wrong").textContent = "Wrong answers: " + result.wrong;
    document.getElementById("result-time").textContent =
        "Time taken: " + result.time_taken_seconds + " seconds";
    document.getElementById("leaderboard-link").href = "/leaderboard?quiz=" + result.quiz_id;
    document.getElementById("history-link").href = "/history?name=" + encodeURIComponent(result.player_name);
    document.getElementById("share-button").addEventListener("click", function(){
        copyScore(result)
    })
    document.getElementById("result-box").hidden = false;
}

async function copyScore(result) {
    const status = document.getElementById("share-status")
    const link = window.location.origin + "/quiz/" + result.quiz_id
    const text = "I scored "+ result.score + " out of "+ result.total_questions + " on QuizMaster. Can you beat me? "+link

    try{
        await navigator.clipboard.writeText(text)
        status.textContent = "Copied! Paste it to your Friends."
    }catch(error){
        status.textContent = "Copy this: "+text
    }
}
