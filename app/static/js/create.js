const message = document.getElementById("message");
const quizForm = document.getElementById("quiz-form");
const questionForm = document.getElementById("question-form");
const questionCount = document.getElementById("question-count");

const questionType = document.getElementById("question-type");
const correctOption = document.getElementById("correct-option");

const optionA = document.getElementById("option-a");
const optionB = document.getElementById("option-b");
const optionC = document.getElementById("option-c");
const optionD = document.getElementById("option-d");

const mcqOptions = document.getElementById("mcq-options");
const trueFalseOptions = document.getElementById("true-false-options");

let quizId = null;
let added = 0;

// Send POST requests to the API.
async function postJson(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Request failed");
    }

    return result;
}

// Update fields according to the selected question type.
function updateQuestionTypeUI() {
    const isTrueFalse = questionType.value === "true_false";

    // Show the appropriate options section.
    mcqOptions.hidden = isTrueFalse;
    trueFalseOptions.hidden = !isTrueFalse;

    if (isTrueFalse) {
        // Store True and False in options A and B.
        optionA.value = "True";
        optionB.value = "False";

        // Disable the MCQ option requirements.
        optionA.required = false;
        optionB.required = false;
        optionC.required = false;
        optionD.required = false;

        // Only A and B are valid answers.
        correctOption.innerHTML = `
            <option value="A">True</option>
            <option value="B">False</option>
        `;

    } else {
        // Restore the MCQ fields.
        if (optionA.value === "True") optionA.value = "";
        if (optionB.value === "False") optionB.value = "";

        optionA.required = true;
        optionB.required = true;
        optionC.required = true;
        optionD.required = true;

        correctOption.innerHTML = `
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
        `;
    }
}

// Listen for question type changes.
questionType.addEventListener("change", updateQuestionTypeUI);

// Create a quiz.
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

        updateQuestionTypeUI();

        message.textContent = "Quiz created. Now add questions.";

    } catch (err) {
        message.textContent = err.message;
    }
});

// Add a question to the quiz.
questionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";

    const selectedType = questionType.value;

    const questionData = {
        text: document.getElementById("question-text").value,
        question_type: selectedType,
        option_a: selectedType === "true_false" ? "True" : optionA.value,
        option_b: selectedType === "true_false" ? "False" : optionB.value,
        correct_option: correctOption.value,
    };

    // Include C and D only for multiple-choice questions.
    if (selectedType === "multiple_choice") {
        questionData.option_c = optionC.value;
        questionData.option_d = optionD.value;
    }

    try {
        await postJson(
            "/api/quizzes/" + quizId + "/questions",
            questionData
        );

        added += 1;
        questionCount.textContent = added + " question(s) added.";

        questionForm.reset();

        // Update the UI after resetting the form.
        updateQuestionTypeUI();

    } catch (err) {
        message.textContent = err.message;
    }
});

// Initialize the form when the page loads.
updateQuestionTypeUI();
