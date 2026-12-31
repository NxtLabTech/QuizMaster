const message = document.getElementById("message");
const quizForm = document.getElementById("quiz-form");
const questionForm = document.getElementById("question-form");
const questionCount = document.getElementById("question-count");
const questionType = document.getElementById("question-type");
const multipleChoiceOptions = document.getElementById("multiple-choice-options");
const optionA = document.getElementById("option-a");
const optionB = document.getElementById("option-b");
const optionC = document.getElementById("option-c");
const optionD = document.getElementById("option-d");
const correctOption = document.getElementById("correct-option");

let quizId = null;
let added = 0;

async function postJson(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Request failed");
    }

    return result;
}

function updateQuestionTypeFields() {
    const isMultipleChoice = questionType.value === "multiple_choice";

    multipleChoiceOptions.hidden = !isMultipleChoice;
    optionC.required = isMultipleChoice;
    optionD.required = isMultipleChoice;

    if (isMultipleChoice) {
        if (optionA.readOnly) {
            optionA.value = "";
            optionB.value = "";
        }

        optionA.readOnly = false;
        optionB.readOnly = false;
    } else {
        optionA.value = "True";
        optionB.value = "False";
        optionA.readOnly = true;
        optionB.readOnly = true;
        optionC.value = "";
        optionD.value = "";
    }

    correctOption.innerHTML = "";

    const allowedAnswers = isMultipleChoice
        ? ["A", "B", "C", "D"]
        : ["A", "B"];

    allowedAnswers.forEach(function (letter) {
        const option = document.createElement("option");
        option.value = letter;
        option.textContent = letter;
        correctOption.appendChild(option);
    });
}

questionType.addEventListener("change", updateQuestionTypeFields);
updateQuestionTypeFields();

quizForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";

    try {
        const quiz = await postJson("/api/quizzes", {
            title: document.getElementById("quiz-title").value,
            description: document.getElementById("quiz-description").value,
            category: document.getElementById("quiz-category").value,
            difficulty: document.getElementById("quiz-difficulty").value,
        });

        quizId = quiz.id;
        quizForm.hidden = true;
        questionForm.hidden = false;
        message.textContent = "Quiz created. Now add questions.";
    } catch (err) {
        message.textContent = err.message;
    }
});

questionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";

    const questionData = {
        text: document.getElementById("question-text").value,
        question_type: questionType.value,
        option_a: document.getElementById("option-a").value,
        option_b: document.getElementById("option-b").value,
        correct_option: correctOption.value,
    };

    if (questionType.value === "multiple_choice") {
        questionData.option_c = optionC.value;
        questionData.option_d = optionD.value;
    }

    try {
        await postJson("/api/quizzes/" + quizId + "/questions", questionData);

        added += 1;
        questionCount.textContent = added + " question(s) added.";

        questionForm.reset();
        updateQuestionTypeFields();
    } catch (err) {
        message.textContent = err.message;
    }
});