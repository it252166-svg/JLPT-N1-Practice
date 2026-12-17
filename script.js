
let questions = [];
let currentQuestion = 0;
let score = 0;
let answered = false;
let currentChoices = [];
let currentAnswer = 0;
let selectedChapter = 1;
let currentCategoryName = "Vocabulary";
// Vocabulary Study
let studyWords = [];
let currentStudyIndex = 0;
// Vocabulary Study Progress
function saveVocabularyProgress() {

    if (currentCategoryName !== "Vocabulary") {
        return;
    }

    let progress = JSON.parse(
        localStorage.getItem("vocabularyStudyProgress") || "{}"
    );

    progress[selectedChapter] = currentStudyIndex;

    localStorage.setItem(
        "vocabularyStudyProgress",
        JSON.stringify(progress)
    );
}

// Chapter Quiz Questions
let chapterQuestions = [];
let chapterResults = JSON.parse(
    localStorage.getItem("chapterResults") || "{}"
);
let grammarChapterResults = JSON.parse(
    localStorage.getItem("grammarChapterResults") || "{}"
);
let wrongQuestions = JSON.parse(
    localStorage.getItem("wrongQuestions") || "[]"
);

// Category ရွေးချယ်ခြင်း
async function selectCategory(category) {
    document.getElementById("message").hidden = true;
currentCategoryName =
    category === "vocabulary" ? "Vocabulary" : "Grammar";
    const file = `data/${category}.json`;

    try {
        const response = await fetch(file);

        if (!response.ok) {
            throw new Error("Data file not found");
        }

        questions = await response.json();
       if (
    category === "vocabulary" ||
    category === "grammar"
) {
    showVocabularyChapters();
    return;
}

        currentQuestion = 0;
        score = 0;

        document.querySelector(".categories").hidden = true;
        document.getElementById("message").textContent = "";

        document.getElementById("quiz").hidden = false;

        document.getElementById("category-title").textContent =
            category.toUpperCase();

        showQuestion();

    } catch (error) {
        document.getElementById("message").textContent =
            "問題データを読み込めませんでした。";
        console.error(error);
    }
}

// မေးခွန်းပြသခြင်း
function showQuestion() {
    answered = false;
    const question = questions[currentQuestion];

    currentChoices = question.choices.map((choice, index) => ({
        text: choice,
        originalIndex: index
    }));

    // 選択肢をランダムに並べ替える
    for (let i = currentChoices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [currentChoices[i], currentChoices[j]] =
            [currentChoices[j], currentChoices[i]];
    }

    // 正解の位置を確認する
    currentAnswer = currentChoices.findIndex(
        choice => choice.originalIndex === question.answer
    );

    document.getElementById("question-number").textContent =
        `問題 ${currentQuestion + 1} / ${questions.length}`;

    document.getElementById("question-text").textContent =
        question.question;

    document.getElementById("feedback").textContent = "";
    document.getElementById("next-button").hidden = true;

    const choicesArea = document.getElementById("choices");
    choicesArea.innerHTML = "";

    currentChoices.forEach((choice, index) => {
        const button = document.createElement("button");

        button.textContent =
            `${["A", "B", "C", "D"][index]}. ${choice.text}`;

        button.className = "choice-button";
        button.onclick = () => checkAnswer(index);

        choicesArea.appendChild(button);
    });
}


// အဖြえစစ်ဆေးခြင်း
function checkAnswer(selected) {
    if (answered) return;

    answered = true;

    const question = questions[currentQuestion];
    const feedback = document.getElementById("feedback");
    const buttons = document.querySelectorAll(".choice-button");

    buttons.forEach(button => {
        button.disabled = true;
    });

    if (selected === currentAnswer) {
        score++;
        feedback.textContent = "正解です！ 🎉";
    } else {
        feedback.innerHTML = "";

const wrongText = document.createElement("span");
wrongText.textContent = "不正解です。";
wrongText.style.color = "red";

feedback.appendChild(wrongText);
feedback.appendChild(document.createElement("br"));
feedback.appendChild(document.createTextNode(
    `正解: ${currentChoices[currentAnswer].text}`
));
       const wrongQuestion = {
    ...question,
    category: isShinKanzenGrammarMode
        ? "shin-kanzen-grammar"
        : (isShinKanzenMode
            ? "shin-kanzen"
            : (question.category || currentCategoryName)),

    chapter: isShinKanzenGrammarMode
        ? shinKanzenGrammarCurrentChapter
        : (isShinKanzenMode
            ? shinKanzenCurrentChapter
            : selectedChapter)
};

        const exists = wrongQuestions.some(item =>
            item.id === wrongQuestion.id &&
            item.category === wrongQuestion.category &&
            item.chapter === wrongQuestion.chapter
        );

        if (!exists) {
            wrongQuestions.push(wrongQuestion);

            localStorage.setItem(
                "wrongQuestions",
                JSON.stringify(wrongQuestions)
            );
        }
    }
let extraInfo = "";

if (isShinKanzenGrammarMode) {

    extraInfo =
        "\n\n文法：" + (question.grammar || "なし") +
        "\nမြန်မာအဓိပ္ပာယ်：" + (question.meaning_my || "なし") +
        "\n解説：" + (question.explanation || "なし");

} else {

    extraInfo =
        "\n\n単語：" + (question.word || "なし") +
        "\n読み方：" + (question.reading || "なし") +
        "\nမြန်မာအဓိပ္ပာယ်：" + (question.meaning_my || "なし") +
        "\n解説：" + (question.explanation || "なし");
}

feedback.appendChild(document.createTextNode(extraInfo));

    document.getElementById("next-button").hidden = false;
}

// နောက်မေးခွန်းသို့သွားခြင်း
function nextQuestion() {

    currentQuestion++;

    if (currentQuestion < questions.length) {

        showQuestion();

    } else {

        showResult();
    }
}
// Result Screen
function showResult() {

    document.getElementById("question-number").hidden = true;
    document.getElementById("question-text").hidden = true;
    document.getElementById("choices").hidden = true;
    document.getElementById("feedback").hidden = true;
    document.getElementById("next-button").hidden = true;
    document.getElementById("result").hidden = false;

    const percentage = Math.round(
        (score / questions.length) * 100
    );

    // 新完全マスター N1 文法 Result
    if (isShinKanzenGrammarMode) {

        let grammarResults = JSON.parse(
            localStorage.getItem("shinKanzenGrammarResults") || "{}"
        );

        const previousResult =
            grammarResults[shinKanzenGrammarCurrentChapter];

        const previousBest = previousResult
            ? (previousResult.bestScore ?? previousResult.score)
            : 0;

        const bestScore = Math.max(previousBest, score);

        const attemptCount = previousResult
            ? (previousResult.attemptCount ?? 1) + 1
            : 1;

        grammarResults[shinKanzenGrammarCurrentChapter] = {
            score: score,
            total: questions.length,
            percentage: percentage,
            bestScore: bestScore,
            bestPercentage: Math.round(
                (bestScore / questions.length) * 100
            ),
            attemptCount: attemptCount
        };

        localStorage.setItem(
            "shinKanzenGrammarResults",
            JSON.stringify(grammarResults)
        );

    // 新完全マスター N1 語彙 Result
    } else if (isShinKanzenMode) {

        let shinResults = JSON.parse(
            localStorage.getItem("shinKanzenResults") || "{}"
        );

        const previousResult =
            shinResults[shinKanzenCurrentChapter];

        const previousBest = previousResult
            ? (previousResult.bestScore ?? previousResult.score)
            : 0;

        const bestScore = Math.max(previousBest, score);

        const attemptCount = previousResult
            ? (previousResult.attemptCount ?? 1) + 1
            : 1;

        shinResults[shinKanzenCurrentChapter] = {
            score: score,
            total: questions.length,
            percentage: percentage,
            bestScore: bestScore,
            bestPercentage: Math.round(
                (bestScore / questions.length) * 100
            ),
            attemptCount: attemptCount
        };

        localStorage.setItem(
            "shinKanzenResults",
            JSON.stringify(shinResults)
        );

    } else {

        // Original Vocabulary / Grammar Result
        if (
            document.getElementById("category-title")
                .textContent.includes("Vocabulary")
        ) {

            const isVocabulary =
                currentCategoryName === "Vocabulary";

            const results = isVocabulary
                ? chapterResults
                : grammarChapterResults;

            const storageKey = isVocabulary
                ? "chapterResults"
                : "grammarChapterResults";

            const previousResult = results[selectedChapter];

            const previousBest = previousResult
                ? (previousResult.bestScore ?? previousResult.score)
                : 0;

            const bestScore = Math.max(previousBest, score);

            const attemptCount = previousResult
                ? (previousResult.attemptCount ?? 1) + 1
                : 1;

            results[selectedChapter] = {
                score: score,
                total: questions.length,
                percentage: percentage,
                bestScore: bestScore,
                bestPercentage: Math.round(
                    (bestScore / questions.length) * 100
                ),
                attemptCount: attemptCount
            };

            localStorage.setItem(
                storageKey,
                JSON.stringify(results)
            );
        }
    }

    document.getElementById("result-score").textContent =
        `正解数：${score} / ${questions.length}`;

    document.getElementById("result-percent").textContent =
        `正解率：${percentage}%`;
}

// Retry
function retryQuiz() {

    currentQuestion = 0;
    score = 0;

    document.getElementById("result").hidden = true;

    document.getElementById("question-number").hidden = false;
    document.getElementById("question-text").hidden = false;
    document.getElementById("choices").hidden = false;
    document.getElementById("feedback").hidden = false;

    showQuestion();
}

// Back to Category
function backToCategories() {
    isShinKanzenMode = false;
    isShinKanzenGrammarMode = false;

    // Quiz and Result
    document.getElementById("result").hidden = true;
    document.getElementById("quiz").hidden = true;

    // Review Screen
    document.getElementById("review-screen").hidden = true;

    // Original Vocabulary Screens
    document.getElementById("chapter-screen").hidden = true;
    document.getElementById("vocabulary-study-screen").hidden = true;

    // 新完全マスター Vocabulary Screens
    document.getElementById("shin-kanzen-chapter-screen").hidden = true;
    document.getElementById("shin-kanzen-study-screen").hidden = true;

    // 新完全マスター Grammar Screens
    document.getElementById("shin-kanzen-grammar-chapter-screen").hidden = true;
    document.getElementById("shin-kanzen-grammar-study-screen").hidden = true;

    // Category Screen
    document.querySelector(".categories").hidden = false;
    document.querySelector("main > h2").hidden = false;

    document.getElementById("message").hidden = false;
    document.getElementById("message").textContent =
        "カテゴリーを選んでください。";

    // Quiz Elements
    document.getElementById("question-number").hidden = false;
    document.getElementById("question-text").hidden = false;
    document.getElementById("choices").hidden = false;
    document.getElementById("feedback").hidden = false;
}


function showReview() {
    document.querySelector(".categories").hidden = true;
    document.getElementById("review-screen").hidden = false;
    document.getElementById("message").hidden = true;

    const list = document.getElementById("review-list");
    list.innerHTML = "";

    if (wrongQuestions.length === 0) {
        list.textContent = "間違えた問題はありません。";
        return;
    }

    wrongQuestions.forEach((question, index) => {
        const div = document.createElement("div");

        div.innerHTML = `
            <h3>問題 ${index + 1}</h3>
            <p>${question.question}</p>
            <p>正解：${question.choices[question.answer]}</p>
            <p>မြန်မာအဓိပ္ပာယ်：${question.meaning_my || "なし"}</p>
            <p>解説：${question.explanation || "なし"}</p>
            <hr>
        `;

        list.appendChild(div);
    });
}
// 間違えた問題を削除
function clearReview() {
    if (wrongQuestions.length === 0) {
        alert("削除する問題はありません。");
        return;
    }

    const confirmDelete = confirm(
        "間違えた問題をすべて削除しますか？"
    );

    if (confirmDelete) {
        wrongQuestions = [];

        localStorage.removeItem("wrongQuestions");

        document.getElementById("review-list").textContent =
            "間違えた問題はありません。";

        alert("間違えた問題を削除しました。");
    }
}
// Vocabulary Chapter Selection
function showVocabularyChapters() {
    document.querySelector(".categories").hidden = true;
    document.getElementById("chapter-screen").hidden = false;
    document.getElementById("chapter-title").textContent =
    `${currentCategoryName} Chapters`;
    document.getElementById("message").hidden = true;
    const currentResults =
    currentCategoryName === "Vocabulary"
        ? chapterResults
        : grammarChapterResults;

const storageKey =
    currentCategoryName === "Vocabulary"
        ? "chapterResults"
        : "grammarChapterResults";
    const chapterList = document.getElementById("chapter-list");
    chapterList.innerHTML = "";

  const totalChapters = Math.ceil(questions.length / 10);

for (let i = 1; i <= totalChapters; i++) {
        const button = document.createElement("button");

        const result = chapterResults[i];

        let resultText = "未挑戦";

       if (result) {
    const bestScore = result.bestScore ?? result.score;
    const attempts = result.attemptCount ?? 1;

    resultText =
        `${result.score} / ${result.total} 正解 | Best: ${bestScore} / ${result.total} | ${attempts}回挑戦`;
}

        button.innerHTML = `
    <strong>Chapter ${i}</strong>
    <br>
    <small>問題 ${(i - 1) * 10 + 1}～${i * 10}</small>
    <br>
    <small>${resultText}</small>

    <div class="progress-container">
        <div class="progress-bar"
             style="width: ${result ? result.percentage : 0}%">
        </div>
    </div>

    <small>${result ? result.percentage : 0}%</small>
`;
button.onclick = () => {
    startVocabularyChapter(i);
};
const resetButton = document.createElement("button");

resetButton.textContent = "記録リセット";

resetButton.onclick = (event) => {
    event.stopPropagation();
    resetChapterResult(i);
};

button.appendChild(resetButton);

        chapterList.appendChild(button);
    }
}

// Start Vocabulary Chapter
async function startVocabularyChapter(chapter) {
    try {
        const dataFile =
            currentCategoryName === "Vocabulary"
                ? "vocabulary"
                : "grammar";

        const response = await fetch(`data/${dataFile}.json`);

        if (!response.ok) {
            throw new Error("Data file not found");
        }

        const allQuestions = await response.json();


// Extra Vocabulary JSON ကို ဖတ်မယ်
let extraWords = [];

if (currentCategoryName === "Vocabulary") {

    // Chapter 1 အတွက် စာအုပ်အခြေခံ Vocabulary ကို အသုံးပြုမယ်
    const extraFile = chapter === 1
        ? "vocabulary-chapter1.json"
        : "vocabulary-extra.json";

    const extraResponse = await fetch(`data/${extraFile}`);

    if (!extraResponse.ok) {
        throw new Error(`${extraFile} not found`);
    }

    extraWords = await extraResponse.json();
}


        selectedChapter = chapter;

        const startIndex = (chapter - 1) * 10;

        // ဒီ Chapter ရဲ့ မေးခွန်း 10 ခုကို သိမ်းမယ်
        chapterQuestions = allQuestions.slice(
            startIndex,
            startIndex + 10
        );

        if (chapterQuestions.length === 0) {
            alert("このChapterには問題がありません。");
            return;
        }

        // Grammar ဆိုရင် Quiz ကို တိုက်ရိုက်စမယ်
        if (currentCategoryName === "Grammar") {
            studyWords = chapterQuestions;
            startQuizAfterStudy();
            return;
        }

        // Vocabulary အားလုံးရဲ့ စကားလုံးအချက်အလက်ကို စုမယ်
        const dictionary = new Map();
        // vocabulary-extra.json ထဲက စကားလုံးတွေကိုပါ ထည့်မယ်
extraWords.forEach(word => {
    dictionary.set(word.word, word);
});

        allQuestions.forEach(question => {
            if (
                question.word &&
                question.reading &&
                question.meaning_my &&
                question.explanation
            ) {
                dictionary.set(question.word, {
                    word: question.word,
                    reading: question.reading,
                    meaning_my: question.meaning_my,
                    explanation: question.explanation
                });
            }
        });

        // Chapter ရဲ့ မေးခွန်း 10 ခုထဲက
        // word နဲ့ choices တွေကို စုမယ်
        const studyMap = new Map();
        // 選択肢の動詞を辞書形に変換する
const choiceWordMap = {
    "踏まえ": "踏まえる",
    "避け": "避ける",
    "疑い": "疑う",
    "崩し": "崩す",
    "免": "免れる",
    "促": "促す",
    "妨": "妨げる",
    "拒": "拒む",
    "保": "保つ",
    "補": "補う",
    "覆": "覆す",
    "支": "支える",
    "見落": "見落とす",
    "見逃": "見逃す",
    "見送": "見送る",
    "見込": "見込む",
    "関わ": "関わる",
    "携わ": "携わる",
    "交わ": "交わる",
    "伴": "伴う",
    "著しく": "著しい",
    "余裕で": "余裕",
"丁寧に": "丁寧",
"徐々に": "徐々に",
"見届け": "見届ける",
    "わずかに": "わずか"
};

        chapterQuestions.forEach(question => {

            // မေးခွန်းရဲ့ အဓိကစကားလုံး
            if (question.word && dictionary.has(question.word)) {
                studyMap.set(
                    question.word,
                    dictionary.get(question.word)
                );
            }

            // ရွေးချယ်စရာ 4 ခု
            if (question.choices) {
                question.choices.forEach(choice => {
                   const normalizedChoice = choiceWordMap[choice] || choice;

if (dictionary.has(normalizedChoice)) {
    studyMap.set(
        normalizedChoice,
        dictionary.get(normalizedChoice)
    );
}
                    
                });
            }
        });

// Study အတွက် စကားလုံးစာရင်း
if (chapter === 1 && currentCategoryName === "Vocabulary") {

    // Chapter 1 စာအုပ်အခြေခံ Vocabulary အားလုံးကို ထည့်မယ်
    const uniqueWords = new Map();

    extraWords.forEach(word => {
        uniqueWords.set(word.word, word);
    });

    studyWords = Array.from(uniqueWords.values());

} else {

    // အခြား Chapter တွေအတွက် မူလစနစ်ကို အသုံးပြုမယ်
    studyWords = Array.from(studyMap.values());
}

        
// မရှိသေးတဲ့ စကားလုံးတွေကို ရှာမယ်
const missingChoices = [
    ...new Set(
        chapterQuestions
            .flatMap(question => question.choices || [])
            .filter(choice =>
                choice.length <= 6 &&
                !dictionary.has(choice)
            )
    )
];

console.log(
    `Chapter ${chapter} - Missing Vocabulary:`,
    missingChoices
);


      if (studyWords.length === 0) {
    alert("学習する単語がありません。");
    return;
}

// 保存された Vocabulary Progress を読み込む
const savedProgress = JSON.parse(
    localStorage.getItem("vocabularyStudyProgress") || "{}"
);

currentStudyIndex = savedProgress[chapter] ?? 0;

// 範囲外の番号なら最初から始める
if (
    currentStudyIndex < 0 ||
    currentStudyIndex >= studyWords.length
) {
    currentStudyIndex = 0;
}

        document.getElementById("chapter-screen").hidden = true;
        document.getElementById("vocabulary-study-screen").hidden = false;

        showStudyWord();

    } catch (error) {
        alert("問題データを読み込めませんでした。");
        console.error(error);
    }
}


// Display Vocabulary Word
function showStudyWord() {

    const word = studyWords[currentStudyIndex];
    saveVocabularyProgress();

    document.getElementById("study-chapter-title").textContent =
        `Vocabulary Chapter ${selectedChapter}`;

    document.getElementById("study-word-number").textContent =
        `単語 ${currentStudyIndex + 1} / ${studyWords.length}`;

    document.getElementById("study-word").textContent =
        word.word || "なし";

    document.getElementById("study-reading").textContent =
        word.reading || "なし";

    document.getElementById("study-meaning").textContent =
        word.meaning_my || "なし";

    document.getElementById("study-explanation").textContent =
        word.explanation || "なし";

    document.getElementById("previous-word-button").disabled =
        currentStudyIndex === 0;

    document.getElementById("next-word-button").disabled =
        currentStudyIndex === studyWords.length - 1;
}


// Previous Word
function previousStudyWord() {

    if (currentStudyIndex > 0) {
        currentStudyIndex--;
        showStudyWord();
    }
}


// Next Word
function nextStudyWord() {

    if (currentStudyIndex < studyWords.length - 1) {
        currentStudyIndex++;
        showStudyWord();
    }
}


// Start Quiz After Vocabulary Study
function startQuizAfterStudy() {

    questions = chapterQuestions;

    currentQuestion = 0;
    score = 0;
    answered = false;

    document.getElementById("chapter-screen").hidden = true;
    document.getElementById("vocabulary-study-screen").hidden = true;

    document.getElementById("quiz").hidden = false;
    document.getElementById("result").hidden = true;

    document.getElementById("question-number").hidden = false;
    document.getElementById("question-text").hidden = false;
    document.getElementById("choices").hidden = false;
    document.getElementById("feedback").hidden = false;

    document.getElementById("category-title").textContent =
        `${currentCategoryName} - Chapter ${selectedChapter}`;

    showQuestion();
}


// Back to Vocabulary Chapters
function backToVocabularyChapters() {

    document.getElementById("vocabulary-study-screen").hidden = true;
    document.getElementById("chapter-screen").hidden = false;

    showVocabularyChapters();
}

function resetChapterResult(chapter) {

    const confirmReset = confirm(
        `${currentCategoryName} Chapter ${chapter} の記録をリセットしますか？`
    );

    if (!confirmReset) {
        return;
    }

    const results =
        currentCategoryName === "Vocabulary"
            ? chapterResults
            : grammarChapterResults;

    const storageKey =
        currentCategoryName === "Vocabulary"
            ? "chapterResults"
            : "grammarChapterResults";

    delete results[chapter];

    localStorage.setItem(
        storageKey,
        JSON.stringify(results)
    );

    showVocabularyChapters();

    alert("記録をリセットしました。");
}
// Exit Quiz Before Completion
function exitQuiz() {
    document.getElementById("quiz").hidden = true;
    document.getElementById("result").hidden = true;

    if (isShinKanzenGrammarMode) {
        isShinKanzenGrammarMode = false;
        showShinKanzenGrammarChapters();

    } else if (isShinKanzenMode) {
        showShinKanzenChapters();

    } else {
        if (currentCategoryName === "Vocabulary") {
            showVocabularyChapters();
        } else if (currentCategoryName === "Grammar") {
            showVocabularyChapters();
        } else {
            backToCategories();
        }
    }
}

// 新完全マスター Chapter Data
let shinKanzenQuestions = [];
let shinKanzenStudyWords = [];
let shinKanzenCurrentChapter = 1;
let isShinKanzenMode = false;
// 新完全マスター N1 文法
let shinKanzenGrammarQuestions = [];
let shinKanzenGrammarItems = [];
let shinKanzenGrammarCurrentChapter = 1;
let currentGrammarStudyIndex = 0;
let isShinKanzenGrammarMode = false;
// Start 新完全マスター Chapter
async function startShinKanzenChapter(chapter) {
    try {
        shinKanzenCurrentChapter = chapter;

        const wordResponse = await fetch(
            `data/shin-kanzen-chapter${chapter}.json`
        );

        if (!wordResponse.ok) {
            throw new Error("Vocabulary file not found");
        }

        shinKanzenStudyWords = await wordResponse.json();

        const questionResponse = await fetch(
            `data/shin-kanzen-chapter${chapter}-questions.json`
        );

        if (!questionResponse.ok) {
            throw new Error("Question file not found");
        }

        shinKanzenQuestions = await questionResponse.json();

        if (shinKanzenStudyWords.length === 0) {
            alert("学習する単語がありません。");
            return;
        }

        if (shinKanzenQuestions.length === 0) {
            alert("問題がありません。");
            return;
        }

       // 保存された新完全マスター Vocabulary Progress を読み込む
const savedProgress = JSON.parse(
    localStorage.getItem("shinKanzenVocabularyProgress") || "{}"
);

currentStudyIndex = savedProgress[chapter] ?? 0;

// 範囲外なら最初から始める
if (
    currentStudyIndex < 0 ||
    currentStudyIndex >= shinKanzenStudyWords.length
) {
    currentStudyIndex = 0;
}

        // 新完全マスター専用画面に切り替える
        document.getElementById("shin-kanzen-chapter-screen").hidden = true;
        document.getElementById("shin-kanzen-study-screen").hidden = false;

        showShinKanzenStudyWord();

    } catch (error) {
        alert("新完全マスターのデータを読み込めませんでした。");
        console.error(error);
    }
}

// 新完全マスター 最初の単語に戻る
function firstShinKanzenWord() {
    currentStudyIndex = 0;
    showShinKanzenStudyWord();
}
// Display 新完全マスター Word
function showShinKanzenStudyWord() {

    const word = shinKanzenStudyWords[currentStudyIndex];
        // 現在の学習位置を保存する
    let progress = JSON.parse(
        localStorage.getItem("shinKanzenVocabularyProgress") || "{}"
    );

    progress[shinKanzenCurrentChapter] = currentStudyIndex;

    localStorage.setItem(
        "shinKanzenVocabularyProgress",
        JSON.stringify(progress)
    );

    document.getElementById("shin-study-chapter-title").textContent =
        `新完全マスター N1 - Chapter ${shinKanzenCurrentChapter}`;

    document.getElementById("shin-study-word-number").textContent =
        `単語 ${currentStudyIndex + 1} / ${shinKanzenStudyWords.length}`;

    document.getElementById("shin-study-word").textContent =
        word.word || "なし";

    document.getElementById("shin-study-reading").textContent =
        word.reading || "なし";

    document.getElementById("shin-study-meaning").textContent =
        word.meaning_my || "なし";

    document.getElementById("shin-study-explanation").textContent =
        word.explanation || "なし";

    document.getElementById("shin-previous-word-button").disabled =
        currentStudyIndex === 0;

    document.getElementById("shin-next-word-button").disabled =
        currentStudyIndex === shinKanzenStudyWords.length - 1;
}

// 新完全マスター Previous Word
function previousShinKanzenWord() {
    if (currentStudyIndex > 0) {
        currentStudyIndex--;
        showShinKanzenStudyWord();
    }
}

// 新完全マスター Next Word
function nextShinKanzenWord() {
    if (currentStudyIndex < shinKanzenStudyWords.length - 1) {
        currentStudyIndex++;
        showShinKanzenStudyWord();
    }
}

// Start 新完全マスター Quiz
function startShinKanzenQuiz() {
    isShinKanzenMode = true;
    questions = shinKanzenQuestions;

    currentQuestion = 0;
    score = 0;
    answered = false;
   document.getElementById("shin-kanzen-study-screen").hidden = true;
    document.getElementById("quiz").hidden = false;
    document.getElementById("result").hidden = true;

    document.getElementById("question-number").hidden = false;
    document.getElementById("question-text").hidden = false;
    document.getElementById("choices").hidden = false;
    document.getElementById("feedback").hidden = false;

    document.getElementById("category-title").textContent =
        `新完全マスター N1 - Chapter ${shinKanzenCurrentChapter}`;

    showQuestion();
}
// 新完全マスター N1 文法 Quiz Start
function startShinKanzenGrammarQuiz() {

    // Grammar questions ကို Quiz အတွက် သတ်မှတ်ခြင်း
    questions = shinKanzenGrammarQuestions;

    currentQuestion = 0;
    score = 0;
    answered = false;

    // Grammar Mode
    isShinKanzenGrammarMode = true;
    isShinKanzenMode = false;

    currentCategoryName = "Shin Kanzen Grammar";
    selectedChapter = shinKanzenGrammarCurrentChapter;

    // Study Screen ကို ဖျောက်ခြင်း
    document.getElementById(
        "shin-kanzen-grammar-study-screen"
    ).hidden = true;

    // Quiz Screen ကို ပြခြင်း
    document.querySelector(".categories").hidden = true;
    document.getElementById("message").hidden = true;
    document.getElementById("quiz").hidden = false;

    document.getElementById("category-title").textContent =
        `新完全マスター N1 文法 - Chapter ${shinKanzenGrammarCurrentChapter}`;

    // Result ကို ဖျောက်ခြင်း
    document.getElementById("result").hidden = true;

    // Quiz UI ကို ပြန်ဖွင့်ခြင်း
    document.getElementById("question-number").hidden = false;
    document.getElementById("question-text").hidden = false;
    document.getElementById("choices").hidden = false;
    document.getElementById("feedback").hidden = false;

    // ပထမဆုံးမေးခွန်းပြခြင်း
    showQuestion();
}
// 新完全マスター Chapter List
function showShinKanzenChapters() {

    // အခြား Screen များကို ဖျောက်မယ်
    document.querySelector(".categories").hidden = true;
    document.querySelector("main > h2").hidden = true;
    document.getElementById("message").hidden = true;

    document.getElementById("chapter-screen").hidden = true;
    document.getElementById("shin-kanzen-study-screen").hidden = true;

    // 新完全マスター Chapter Screen ကို ပြမယ်
    document.getElementById("shin-kanzen-chapter-screen").hidden = false;

    const chapterList = document.getElementById(
        "shin-kanzen-chapter-list"
    );

    chapterList.innerHTML = "";

    // Chapter 1 ～ 30
    for (let i = 1; i <= 30; i++) {

        const button = document.createElement("button");
// 保存されたテスト結果を取得
const shinResults = JSON.parse(
    localStorage.getItem("shinKanzenResults") || "{}"
);

const result = shinResults[i];

if (result) {
    button.textContent =
        `Chapter ${i} - ${result.bestScore}/${result.total}点`;
} else {
    button.textContent = `Chapter ${i} - 未受験`;
}

        button.onclick = function () {
            startShinKanzenChapter(i);
        };

        chapterList.appendChild(button);
    }
}

// 新完全マスター N1 文法 Chapter List
function showShinKanzenGrammarChapters() {

    // 他の画面を隠す
    document.querySelector(".categories").hidden = true;
    document.querySelector("main > h2").hidden = true;
    document.getElementById("message").hidden = true;

    document.getElementById("chapter-screen").hidden = true;
    document.getElementById("shin-kanzen-chapter-screen").hidden = true;
    document.getElementById("shin-kanzen-study-screen").hidden = true;

    document.getElementById("shin-kanzen-grammar-study-screen").hidden = true;

    // Grammar Chapter画面を表示
    document.getElementById(
        "shin-kanzen-grammar-chapter-screen"
    ).hidden = false;

    const chapterList = document.getElementById(
        "shin-kanzen-grammar-chapter-list"
    );

    chapterList.innerHTML = "";

    // 保存されたテスト結果
    const results = JSON.parse(
        localStorage.getItem("shinKanzenGrammarResults") || "{}"
    );

    // Chapter 1 ～ 31
    for (let i = 1; i <= 31; i++) {

        const button = document.createElement("button");

        const result = results[i];

        if (result) {
            button.textContent =
                `Chapter ${i} - ${result.bestScore}/${result.total}点`;
        } else {
            button.textContent = `Chapter ${i} - 未受験`;
        }

        button.onclick = function () {
            startShinKanzenGrammarChapter(i);
        };

        chapterList.appendChild(button);
    }
}
// 新完全マスター N1 文法 Chapter Start
async function startShinKanzenGrammarChapter(chapter) {

    try {

        shinKanzenGrammarCurrentChapter = chapter;

        // 文法学習データを読み込む
        const grammarResponse = await fetch(
            `data/shin-kanzen-grammar-chapter${chapter}.json`
        );

        if (!grammarResponse.ok) {
            throw new Error("Grammar file not found");
        }

        shinKanzenGrammarItems = await grammarResponse.json();

        // 練習問題データを読み込む
        const questionResponse = await fetch(
            `data/shin-kanzen-grammar-chapter${chapter}-questions.json`
        );

        if (!questionResponse.ok) {
            throw new Error("Question file not found");
        }

        shinKanzenGrammarQuestions = await questionResponse.json();

        if (shinKanzenGrammarItems.length === 0) {
            alert("学習する文法がありません。");
            return;
        }

        if (shinKanzenGrammarQuestions.length === 0) {
            alert("問題がありません。");
            return;
        }

        // 初めの文法から表示
        currentGrammarStudyIndex = 0;

        // 他の画面を隠す
        document.getElementById(
            "shin-kanzen-grammar-chapter-screen"
        ).hidden = true;

        document.getElementById(
            "shin-kanzen-grammar-study-screen"
        ).hidden = false;

        // Grammar Mode
        isShinKanzenGrammarMode = true;
        isShinKanzenMode = false;

        showShinKanzenGrammarItem();

    } catch (error) {

        alert("新完全マスター文法のデータを読み込めませんでした。");
        console.error(error);

    }
}

// Display 新完全マスター N1 Grammar
function showShinKanzenGrammarItem() {
    

    const item = shinKanzenGrammarItems[currentGrammarStudyIndex];

    if (!item) {
        return;
    }

    document.getElementById(
        "shin-grammar-study-chapter-title"
    ).textContent =
        `新完全マスター N1 文法 - Chapter ${shinKanzenGrammarCurrentChapter}`;

    document.getElementById(
        "shin-grammar-study-number"
    ).textContent =
        `文法 ${currentGrammarStudyIndex + 1} / ${shinKanzenGrammarItems.length}`;

    document.getElementById(
        "shin-grammar-study-title"
    ).textContent = item.grammar || "";

    document.getElementById(
        "shin-grammar-study-connection"
    ).textContent = item.connection || "";

    document.getElementById(
        "shin-grammar-study-meaning"
    ).textContent = item.meaning || "";

    document.getElementById(
        "shin-grammar-study-meaning-my"
    ).textContent = item.meaning_my || "";

    document.getElementById(
        "shin-grammar-study-example"
    ).textContent = item.example || "";

    document.getElementById(
        "shin-grammar-study-explanation"
    ).textContent = item.explanation || "";

    // 前へ・次へボタンの制御
    document.getElementById(
        "previous-shin-grammar-button"
    ).disabled = currentGrammarStudyIndex === 0;

    document.getElementById(
        "next-shin-grammar-button"
    ).disabled =
        currentGrammarStudyIndex === shinKanzenGrammarItems.length - 1;
}
// 前の文法
function previousShinKanzenGrammar() {
    if (currentGrammarStudyIndex > 0) {
        currentGrammarStudyIndex--;
        showShinKanzenGrammarItem();
    }
}

// 次の文法
function nextShinKanzenGrammar() {
    if (currentGrammarStudyIndex < shinKanzenGrammarItems.length - 1) {
        currentGrammarStudyIndex++;
        showShinKanzenGrammarItem();
    }
}

// Vocabulary 音声再生
function speakWord(readingId, wordId) {

    // 読み方を取得
    let reading = document.getElementById(readingId).textContent.trim();

    // 読み方がない場合は単語を使う
    if (!reading) {
        reading = document.getElementById(wordId).textContent.trim();
    }

    if (!reading) {
        return;
    }

    // 前の音声を停止
    speechSynthesis.cancel();

    // 音声を作成
    const speech = new SpeechSynthesisUtterance(reading);

    // 日本語に設定
    speech.lang = "ja-JP";

    // 読み上げ速度
    speech.rate = 0.85;

    // 音声再生
    speechSynthesis.speak(speech);
}