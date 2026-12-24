
let questions = [];
let currentQuestion = 0;
let score = 0;
let answered = false;
let currentChoices = [];
let currentAnswer = 0;
let selectedChapter = 1;
let userAnswers = [];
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
      // Homeのタイトルを隠す
    document.getElementById("home-header").style.display = "none";
    document.getElementById("message").hidden = true;

    // Reading は専用画面で開始する
    if (category === "reading") {
        await startReading();
        return;
    }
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
document.getElementById("quiz").classList.remove("grammar-quiz");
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
// 問題表示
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

    currentAnswer = currentChoices.findIndex(
        choice => choice.originalIndex === question.answer
    );

    document.getElementById("question-number").textContent =
        `問題 ${currentQuestion + 1} / ${questions.length}`;

    // Progress Bar
    const progressFill = document.getElementById(
        "grammar-quiz-progress-fill"
    );

    if (progressFill && questions.length > 0) {
        progressFill.style.width =
            `${((currentQuestion + 1) / questions.length) * 100}%`;
    }

    document.getElementById("question-text").textContent =
        question.question;

    document.getElementById("feedback").innerHTML = "";
    document.getElementById("next-button").hidden = true;
    
    // Previous / Next Button Control
document.getElementById("previous-question-button").disabled =
    currentQuestion === 0;

document.getElementById("next-button").hidden = answered;

    // 前の問題ボタン
    const previousButton = document.getElementById(
        "previous-question-button"
    );

    if (previousButton) {
        previousButton.disabled = currentQuestion === 0;
    }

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

    // 前に回答した問題なら回答を復元する
    if (userAnswers[currentQuestion] !== null &&
        userAnswers[currentQuestion] !== undefined) {

        const savedIndex = currentChoices.findIndex(
            choice => choice.originalIndex === userAnswers[currentQuestion]
        );

        if (savedIndex !== -1) {
            checkAnswer(savedIndex);
        }
    }
}

// အဖြえစစ်ဆေးခြင်း
function checkAnswer(selected) {
    if (answered) return;

   answered = true;

// 今の問題の回答を保存
userAnswers[currentQuestion] =
    currentChoices[selected].originalIndex;

// Score ကို ပြန်တွက်မယ် (二重加算を防ぐ)
score = userAnswers.reduce((total, answer, index) => {

    if (answer === null || answer === undefined) {
        return total;
    }

    return total +
        (answer === questions[index].answer ? 1 : 0);

}, 0);

    const question = questions[currentQuestion];
    const feedback = document.getElementById("feedback");
    const buttons = document.querySelectorAll(".choice-button");

    buttons.forEach((button, index) => {
        button.disabled = true;

        // 正解 Button ကို Green ပြမယ်
        if (index === currentAnswer) {
            button.classList.add("correct");
        }

        // ရွေးထားတဲ့အဖြေမှားရင် Pink ပြမယ်
        if (index === selected && selected !== currentAnswer) {
            button.classList.add("incorrect");
        }
    });

    feedback.innerHTML = "";

    if (selected === currentAnswer) {
        score++;

        const correctText = document.createElement("strong");
        correctText.textContent = "正解です！ 🎉";
        correctText.style.color = "#367b50";

        feedback.appendChild(correctText);

    } else {
        const wrongText = document.createElement("strong");
        wrongText.textContent = "不正解です。";
        wrongText.style.color = "#c45d7b";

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

    const explanation = document.createElement("div");
    explanation.style.whiteSpace = "pre-line";
    explanation.style.marginTop = "15px";
    explanation.textContent = extraInfo;

    feedback.appendChild(explanation);

    document.getElementById("next-button").hidden = false;
}

// Previous Question
function previousQuestion() {

    if (currentQuestion <= 0) return;

    currentQuestion--;

    showQuestion();
}
// Next Question
function nextQuestion() {

    if (currentQuestion < questions.length - 1) {

        currentQuestion++;

        showQuestion();

    } else {

        showResult();
    }
}
// 前の問題へ戻る
function previousQuestion() {

    if (currentQuestion > 0) {

        currentQuestion--;

        showQuestion();
    }
}

// Result Screen
function showResult() {

    // Hide Quiz Elements
    document.getElementById("question-number").hidden = true;
    document.getElementById("question-text").hidden = true;
    document.getElementById("choices").hidden = true;
    document.getElementById("feedback").hidden = true;
    document.getElementById("next-button").hidden = true;

    // Grammar Quiz Layout
if (isShinKanzenGrammarMode) {

 document.querySelector(
    "#quiz .grammar-question-navigation"
).hidden = true;

    document.querySelector(
        "#quiz .grammar-question-card"
    ).hidden = true;

    document.getElementById("choices").hidden = true;
    document.getElementById("feedback").hidden = true;

    document.querySelector(
        "#quiz .grammar-quiz-bottom-navigation"
    ).hidden = true;
}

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

    document.getElementById("result-score").textContent =
        `正解数：${score} / ${questions.length}`;

    document.getElementById("result-percent").textContent =
        `正解率：${percentage}%`;
}

// Retry
function retryQuiz() {
currentQuestion = 0;
score = 0;
answered = false;

userAnswers = new Array(questions.length).fill(null);

    document.getElementById("result").hidden = true;

    document.getElementById("question-number").hidden = false;
    document.getElementById("question-text").hidden = false;
    document.getElementById("choices").hidden = false;
    document.getElementById("feedback").hidden = false;

    // Grammar Quiz Layout ပြန်ဖော်မယ်
    if (isShinKanzenGrammarMode) {

        document.querySelector(
    "#quiz .grammar-question-navigation"
).hidden = false;

        document.querySelector(
            "#quiz .grammar-question-card"
        ).hidden = false;

        document.querySelector(
            "#quiz .grammar-quiz-bottom-navigation"
        ).hidden = false;
    }

    showQuestion();
}

function backToCategories() {
  document.getElementById("home-header").style.display = "block";

    // Reading画面から戻る前にProgressを保存
    if (!document.getElementById("reading-screen").hidden) {
        saveReadingTime();
        saveReadingProgress();
    }

    // Reading Timerを停止
    stopReadingInterval();

    // Reading Screenを隠す
    document.getElementById("reading-screen").hidden = true;

    isShinKanzenMode = false;
    isShinKanzenGrammarMode = false;

   // Quiz and Result
document.getElementById("result").hidden = true;
document.getElementById("quiz").classList.remove("grammar-quiz");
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

    document.getElementById("home-header").style.display = "none";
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

    const chapterList = document.getElementById("chapter-list");
    chapterList.innerHTML = "";

    const totalChapters = Math.ceil(questions.length / 10);

    const results =
        currentCategoryName === "Vocabulary"
            ? chapterResults
            : grammarChapterResults;

    for (let i = 1; i <= totalChapters; i++) {

        const result = results[i];

        const chapterRow = document.createElement("div");
        chapterRow.className = "chapter-row";

        const chapterButton = document.createElement("button");
        chapterButton.className = "chapter-button";

        let resultText = "未挑戦";

        if (result) {
            const bestScore = result.bestScore ?? result.score;
            const attempts = result.attemptCount ?? 1;

            resultText =
                `${result.score} / ${result.total} 正解 | ` +
                `Best: ${bestScore} / ${result.total} | ` +
                `${attempts}回挑戦`;
        }

        chapterButton.innerHTML = `
            <strong>Chapter ${i}</strong>
            <br>
            <small>問題 ${(i - 1) * 10 + 1}～${Math.min(i * 10, questions.length)}</small>
            <br>
            <small>${resultText}</small>

            <div class="progress-container">
                <div class="progress-bar"
                     style="width: ${result ? result.percentage : 0}%">
                </div>
            </div>

            <small>${result ? result.percentage : 0}%</small>
        `;

        chapterButton.onclick = () => {
            startVocabularyChapter(i);
        };

        const resetButton = document.createElement("button");
        resetButton.className = "reset-button";
        resetButton.textContent = "記録リセット";

        resetButton.onclick = () => {
            resetChapterResult(i);
        };

        chapterRow.appendChild(chapterButton);
        chapterRow.appendChild(resetButton);

        chapterList.appendChild(chapterRow);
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
    document.getElementById("quiz").classList.remove("grammar-quiz");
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

    document.getElementById("quiz").classList.remove("grammar-quiz");

    if (isShinKanzenGrammarMode) {
        isShinKanzenGrammarMode = false;
        showShinKanzenGrammarChapters();

    } else if (isShinKanzenMode) {
        showShinKanzenChapters();

    } else {
        if (
            currentCategoryName === "Vocabulary" ||
            currentCategoryName === "Grammar"
        ) {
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

// Grammar Study Progress ကို Save လုပ်မယ်
function saveShinKanzenGrammarProgress() {

    let progress = JSON.parse(
        localStorage.getItem("shinKanzenGrammarProgress") || "{}"
    );

    progress[shinKanzenGrammarCurrentChapter] =
        currentGrammarStudyIndex;

    localStorage.setItem(
        "shinKanzenGrammarProgress",
        JSON.stringify(progress)
    );
}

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
   document.getElementById("quiz").classList.remove("grammar-quiz");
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

userAnswers = new Array(questions.length).fill(null);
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
    document.getElementById("quiz").classList.add("grammar-quiz");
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

// 新完全マスター N1 文法 Exercise Start
async function startShinKanzenGrammarExercise(chapter) {

    try {

        shinKanzenGrammarCurrentChapter = chapter;

        const response = await fetch(
            `data/shin-kanzen-grammar-chapter${chapter}-questions.json`
        );

        if (!response.ok) {
            throw new Error("Grammar question file not found");
        }

        shinKanzenGrammarQuestions = await response.json();

        if (shinKanzenGrammarQuestions.length === 0) {
            alert("問題がありません。");
            return;
        }

        document.getElementById(
            "shin-kanzen-grammar-chapter-screen"
        ).hidden = true;

        startShinKanzenGrammarQuiz();

    } catch (error) {

        alert("文法問題を読み込めませんでした。");
        console.error("Grammar Exercise Error:", error);

    }
}

// 新完全マスター Chapter List
function showShinKanzenChapters() {

    document.getElementById("home-header").style.display = "none";

    document.querySelector(".categories").hidden = true;
    document.getElementById("message").hidden = true;

    document.getElementById("chapter-screen").hidden = true;
    document.getElementById("shin-kanzen-study-screen").hidden = true;

    document.getElementById("shin-kanzen-chapter-screen").hidden = false;

    const chapterList = document.getElementById(
        "shin-kanzen-chapter-list"
    );

    chapterList.innerHTML = "";

    const shinResults = JSON.parse(
        localStorage.getItem("shinKanzenResults") || "{}"
    );

    // Chapter 1 ～ 30
    for (let i = 1; i <= 30; i++) {

        const result = shinResults[i];

        // Chapter Card
        const card = document.createElement("div");
        card.className = "shin-chapter-card";

        // Chapter Title
        const title = document.createElement("h3");
        title.textContent = `Chapter ${i}`;

        // Score
        const scoreText = document.createElement("p");

        if (result) {
            const bestScore = result.bestScore ?? result.score;

            scoreText.textContent =
                `Best: ${bestScore} / ${result.total}点`;
        } else {
            scoreText.textContent = "未受験";
        }

        // Progress Bar
        const progressContainer = document.createElement("div");
        progressContainer.className = "progress-container";

        const progressBar = document.createElement("div");
        progressBar.className = "progress-bar";

        progressBar.style.width =
            `${result ? result.bestPercentage ?? result.percentage : 0}%`;

        progressContainer.appendChild(progressBar);

        // Button Area
        const buttonArea = document.createElement("div");
        buttonArea.className = "shin-chapter-buttons";

        // 単語練習 Button
        const studyButton = document.createElement("button");
        studyButton.className = "shin-study-button";
        studyButton.textContent = "単語練習";

        studyButton.onclick = () => {
            startShinKanzenChapter(i);
        };

        // Exercise Button
        const exerciseButton = document.createElement("button");
        exerciseButton.className = "start-button";
        exerciseButton.textContent = "Exercise";

        exerciseButton.onclick = () => {
            startShinKanzenExercise(i);
        };

        buttonArea.appendChild(studyButton);
        buttonArea.appendChild(exerciseButton);

        // Card Layout
        card.appendChild(title);
        card.appendChild(scoreText);
        card.appendChild(progressContainer);
        card.appendChild(buttonArea);

        chapterList.appendChild(card);
    }
}

// 新完全マスター Chapter Exercise Start
async function startShinKanzenExercise(chapter) {

    try {

        shinKanzenCurrentChapter = chapter;

        const response = await fetch(
            `data/shin-kanzen-chapter${chapter}-questions.json`
        );

        if (!response.ok) {
            throw new Error("Question file not found");
        }

        shinKanzenQuestions = await response.json();

        if (shinKanzenQuestions.length === 0) {
            alert("問題がありません。");
            return;
        }

        // Study Screen မဖြတ်ဘဲ Quiz ကို တိုက်ရိုက်စမယ်
        document.getElementById(
            "shin-kanzen-chapter-screen"
        ).hidden = true;

        startShinKanzenQuiz();

    } catch (error) {

        alert("問題データを読み込めませんでした。");
        console.error(error);

    }
}


// 新完全マスター N1 文法 Chapter List
function showShinKanzenGrammarChapters() {

    document.getElementById("home-header").style.display = "none";
    document.getElementById("quiz").hidden = true;
document.getElementById("result").hidden = true;
    document.querySelector(".categories").hidden = true;
    document.getElementById("message").hidden = true;

    document.getElementById("chapter-screen").hidden = true;
    document.getElementById("shin-kanzen-chapter-screen").hidden = true;
    document.getElementById("shin-kanzen-study-screen").hidden = true;
    document.getElementById("shin-kanzen-grammar-study-screen").hidden = true;

    document.getElementById(
        "shin-kanzen-grammar-chapter-screen"
    ).hidden = false;

    const chapterList = document.getElementById(
        "shin-kanzen-grammar-chapter-list"
    );

    chapterList.innerHTML = "";

    const results = JSON.parse(
        localStorage.getItem("shinKanzenGrammarResults") || "{}"
    );

    // Chapter 1 ～ 31
    for (let i = 1; i <= 31; i++) {

        const result = results[i];

        const card = document.createElement("div");
        card.className = "shin-chapter-card";

        // Chapter Title
        const title = document.createElement("h3");
        title.textContent = `Chapter ${i}`;

        // Score
        const scoreText = document.createElement("p");

        if (result) {
            const bestScore = result.bestScore ?? result.score;
            scoreText.textContent =
                `Best: ${bestScore} / ${result.total}点`;
        } else {
            scoreText.textContent = "未受験";
        }

        // Progress Bar
        const progressContainer = document.createElement("div");
        progressContainer.className = "progress-container";

        const progressBar = document.createElement("div");
        progressBar.className = "progress-bar";

        const percentage = result
            ? (result.bestPercentage ?? result.percentage ?? 0)
            : 0;

        progressBar.style.width = `${percentage}%`;

        progressContainer.appendChild(progressBar);

        // Buttons
        const buttonArea = document.createElement("div");
        buttonArea.className = "shin-chapter-buttons";

        // Grammar Study
        const studyButton = document.createElement("button");
        studyButton.className = "shin-study-button";
        studyButton.textContent = "文法学習";

        studyButton.onclick = () => {
            startShinKanzenGrammarChapter(i);
        };

        // Exercise
        const exerciseButton = document.createElement("button");
        exerciseButton.className = "start-button";
        exerciseButton.textContent = "Exercise";

        exerciseButton.onclick = () => {
            startShinKanzenGrammarExercise(i);
        };

        buttonArea.appendChild(studyButton);
        buttonArea.appendChild(exerciseButton);

        card.appendChild(title);
        card.appendChild(scoreText);
        card.appendChild(progressContainer);
        card.appendChild(buttonArea);

        chapterList.appendChild(card);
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

        
// 保存された Grammar Progress を読み込む
const savedProgress = JSON.parse(
    localStorage.getItem("shinKanzenGrammarProgress") || "{}"
);

currentGrammarStudyIndex =
    savedProgress[chapter] ?? 0;

// 範囲外なら最初から開始
if (
    currentGrammarStudyIndex < 0 ||
    currentGrammarStudyIndex >= shinKanzenGrammarItems.length
) {
    currentGrammarStudyIndex = 0;
}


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

        alert(
            `Chapter ${chapter} のデータ読み込みに失敗しました。\n` +
            error.message
        );

        console.error(
            "Grammar Chapter Error:",
            error
        );

    }
}

// Display 新完全マスター N1 Grammar
function showShinKanzenGrammarItem() {
    

    const item = shinKanzenGrammarItems[currentGrammarStudyIndex];

    if (!item) {
        return;
    }
// 現在のGrammar Progressを保存
saveShinKanzenGrammarProgress();
    
    document.getElementById(
        "shin-grammar-study-number"
    ).textContent =
        `文法 ${currentGrammarStudyIndex + 1} / ${shinKanzenGrammarItems.length}`;
        // Grammar Progress Bar ကို Update လုပ်မယ်
const grammarProgressPercentage =
    ((currentGrammarStudyIndex + 1) /
    shinKanzenGrammarItems.length) * 100;

document.getElementById(
    "shin-grammar-progress-fill"
).style.width = `${grammarProgressPercentage}%`;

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
// Previous Grammar
function previousShinKanzenGrammarItem() {
    if (currentGrammarStudyIndex > 0) {
        currentGrammarStudyIndex--;
        showShinKanzenGrammarItem();
    }
}
// Quiz から Grammar Study に戻る
function returnToGrammarStudy() {

    document.getElementById("quiz").hidden = true;
    document.getElementById("result").hidden = true;

    document.getElementById(
        "shin-kanzen-grammar-study-screen"
    ).hidden = false;

    showShinKanzenGrammarItem();
}
// Next Grammar
function nextShinKanzenGrammarItem() {
    if (currentGrammarStudyIndex < shinKanzenGrammarItems.length - 1) {
        currentGrammarStudyIndex++;
        showShinKanzenGrammarItem();
    }
}


// Vocabulary 音声再生
function speakWord(readingId, wordId) {

    if (!("speechSynthesis" in window)) {
        alert("このブラウザは音声再生に対応していません。");
        return;
    }

    const readingElement = document.getElementById(readingId);
    const wordElement = document.getElementById(wordId);

    if (!readingElement || !wordElement) {
        console.error("Vocabulary element not found");
        return;
    }

    let reading = readingElement.textContent.trim();

    if (!reading || reading === "なし") {
        reading = wordElement.textContent.trim();
    }

    if (!reading || reading === "なし") return;

    const synth = window.speechSynthesis;

    synth.cancel();

    const speech = new SpeechSynthesisUtterance(reading);

    speech.lang = "ja-JP";
    speech.rate = 0.85;
    speech.pitch = 1;
    speech.volume = 1;

    function playJapaneseVoice() {

        const voices = synth.getVoices();

        const japaneseVoice = voices.find(
            voice => voice.lang.toLowerCase() === "ja-jp"
        ) || voices.find(
            voice => voice.lang.toLowerCase().startsWith("ja")
        );

        if (japaneseVoice) {
            speech.voice = japaneseVoice;
        }

        synth.speak(speech);
    }

    if (synth.getVoices().length > 0) {
        playJapaneseVoice();
    } else {
        synth.onvoiceschanged = function () {
            playJapaneseVoice();
            synth.onvoiceschanged = null;
        };
    }
}


// =====================================
// Reading Module
// =====================================

let readingQuestions = [];
let readingIndex = 0;
let readingAnswered = [];
let readingTimes = [];
let readingElapsed = 0;
let readingStartedAt = 0;
let readingInterval = null;
let readingRunning = false;
// Reading Progress 保存
function saveReadingProgress() {

    if (readingQuestions.length === 0) return;

    let elapsed = readingElapsed;

    if (readingRunning) {
        elapsed += Date.now() - readingStartedAt;
    }

    const times = [...readingTimes];
    times[readingIndex] = elapsed;

    const progress = {
        index: readingIndex,
        answered: readingAnswered,
        times: times,
        elapsed: elapsed
    };

    localStorage.setItem(
        "readingProgress",
        JSON.stringify(progress)
    );
}


// Reading Start
async function startReading() {

    try {
        const response = await fetch("data/reading.json");

        if (!response.ok) {
            throw new Error("reading.json not found");
        }

        readingQuestions = await response.json();

        if (!Array.isArray(readingQuestions) ||
            readingQuestions.length === 0) {
            alert("読解問題がありません。");
            return;
        }

      // 保存された Reading Progress を読み込む
const savedProgress = JSON.parse(
    localStorage.getItem("readingProgress") || "null"
);

if (
    savedProgress &&
    savedProgress.answered &&
    savedProgress.answered.length === readingQuestions.length &&
    savedProgress.times &&
    savedProgress.times.length === readingQuestions.length &&
    savedProgress.index >= 0 &&
    savedProgress.index < readingQuestions.length
) {

    // 前回の続きから開始
    readingIndex = savedProgress.index;
    readingAnswered = savedProgress.answered;
    readingTimes = savedProgress.times;
    readingElapsed = savedProgress.elapsed || 0;

} else {

    // 保存データがない場合は最初から開始
    readingIndex = 0;
    readingAnswered = new Array(readingQuestions.length).fill(null);
    readingTimes = new Array(readingQuestions.length).fill(0);
    readingElapsed = 0;
}

stopReadingInterval();

        // 他の画面を隠す
        document.querySelector(".categories").hidden = true;
     
        document.getElementById("quiz").hidden = true;
        document.getElementById("chapter-screen").hidden = true;
        document.getElementById("review-screen").hidden = true;

        // Reading画面を表示
        document.getElementById("message").hidden = true;
        document.getElementById("reading-screen").hidden = false;

        showReadingQuestion();

    } catch (error) {
        alert("読解データを読み込めませんでした。");
        console.error(error);
    }
}


// Reading Question Display
function showReadingQuestion() {
    // Reading画面の表示を元に戻す
document.getElementById("reading-choices").hidden = false;
document.getElementById("reading-question").hidden = false;
document.getElementById("reading-instruction").hidden = false;
document.getElementById("reading-feedback").hidden = false;

document.getElementById("reading-previous-button").hidden = false;
document.getElementById("reading-next-button").hidden = false;

    stopReadingInterval();

    const question = readingQuestions[readingIndex];

    if (!question) return;

    readingElapsed = readingTimes[readingIndex] || 0;

    document.getElementById("reading-progress").textContent =
        `問題 ${readingIndex + 1} / ${readingQuestions.length}`;

    document.getElementById("reading-instruction").textContent = "";

    document.getElementById("reading-question").textContent =
        question.question || "";

    document.getElementById("reading-feedback").textContent = "";

    document.getElementById("reading-result").hidden = true;

    // Keywordは問題を表示しただけでは出さない
    document.getElementById("reading-keywords").hidden = true;
    document.getElementById("reading-keyword-detail").hidden = true;

    renderReadingPassage();

    const choicesArea = document.getElementById("reading-choices");
    choicesArea.innerHTML = "";

    question.choices.forEach((choice, index) => {

        const button = document.createElement("button");

        button.textContent =
            `${["A", "B", "C", "D"][index]}. ${choice}`;

        button.onclick = () => checkReadingAnswer(index);

        if (readingAnswered[readingIndex] !== null) {
            button.disabled = true;

            if (index === question.answer) {
                button.style.background = "#d8f3dc";
            }

            if (index === readingAnswered[readingIndex] &&
                index !== question.answer) {
                button.style.background = "#ffd6d6";
            }
        }

        choicesArea.appendChild(button);
    });

    if (readingAnswered[readingIndex] !== null) {
        showReadingFeedback();
    }

    document.getElementById("reading-previous-button").disabled =
        readingIndex === 0;

 
document.getElementById("reading-next-button").textContent = "→";

document.getElementById("reading-next-button").setAttribute(
    "aria-label",
    readingIndex === readingQuestions.length - 1
        ? "結果を見る"
        : "次の問題"
);

    updateReadingTimer();
}


// Passage Keyword Highlight
function escapeReadingHTML(text) {
    return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


function renderReadingPassage() {

    const question = readingQuestions[readingIndex];

    let passage = escapeReadingHTML(question.passage || "");

    const keywords = question.keywords || [];

    keywords.forEach(item => {

        const word = escapeReadingHTML(item.word || "");

        if (!word) return;

        const safeWord = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        passage = passage.replace(
            new RegExp(safeWord, "g"),
            `<span class="reading-highlight">${word}</span>`
        );
    });

    document.getElementById("reading-passage").innerHTML = passage;
}


// Keyword 作成
function createReadingKeywords() {

    const question = readingQuestions[readingIndex];
    const keywords = question.keywords || [];

    const area = document.getElementById("reading-keywords");

    area.innerHTML = "";

    if (keywords.length === 0) {
        area.textContent = "キーワードが登録されていません。";
        area.hidden = false;
        return;
    }

    keywords.forEach(item => {

        const button = document.createElement("button");

        button.textContent = item.word;

        button.onclick = () => showReadingKeywordDetail(item);

        area.appendChild(button);
    });

    area.hidden = false;
}


// Keyword Detail
function showReadingKeywordDetail(item) {

    document.getElementById("reading-keyword-detail").hidden = false;

    document.getElementById("reading-keyword-word").textContent =
        item.word || "";

    document.getElementById("reading-keyword-reading").textContent =
        item.reading || "";

    document.getElementById("reading-keyword-meaning").textContent =
        item.meaning_my || "";

    document.getElementById("reading-keyword-explanation").textContent =
        item.explanation || "";
}


// Answer Check
function checkReadingAnswer(selected) {

    if (readingAnswered[readingIndex] !== null) return;
readingAnswered[readingIndex] = selected;

endReadingTimer();

// Progress ကို သိမ်းမယ်
saveReadingProgress();

    showReadingFeedback();

    const buttons = document.querySelectorAll(
        "#reading-choices button"
    );

    const question = readingQuestions[readingIndex];

    buttons.forEach((button, index) => {

        button.disabled = true;

        if (index === question.answer) {
            button.style.background = "#d8f3dc";
        }

        if (index === selected && selected !== question.answer) {
            button.style.background = "#ffd6d6";
        }
    });
}


// Answer Feedback
function showReadingFeedback() {

    const question = readingQuestions[readingIndex];
    const selected = readingAnswered[readingIndex];

    const feedback = document.getElementById("reading-feedback");

    if (selected === question.answer) {

        feedback.textContent = "正解です！ 🎉";
        feedback.style.color = "green";

    } else {

        feedback.textContent =
            `不正解です。正解：${question.choices[question.answer]}`;

        feedback.style.color = "red";
    }

    if (question.explanation) {
        feedback.textContent += "\n" + question.explanation;
    }
}


// Timer
function formatReadingTime(milliseconds) {

    const totalSeconds = Math.floor(milliseconds / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [
        hours,
        minutes,
        seconds
    ].map(number => String(number).padStart(2, "0")).join(":");
}


function updateReadingTimer() {

    let elapsed = readingElapsed;

    if (readingRunning) {
        elapsed += Date.now() - readingStartedAt;
    }

    document.getElementById("reading-timer").textContent =
        formatReadingTime(elapsed);
        saveReadingProgress();
}


function startReadingTimer() {

    if (readingRunning) return;

    readingRunning = true;
    readingStartedAt = Date.now();

    readingInterval = setInterval(updateReadingTimer, 1000);

    updateReadingTimer();
    saveReadingProgress();
}


function endReadingTimer() {

    if (!readingRunning) return;

    readingElapsed += Date.now() - readingStartedAt;

    stopReadingInterval();

    readingTimes[readingIndex] = readingElapsed;

    updateReadingTimer();
}


function stopReadingInterval() {

    if (readingInterval !== null) {
        clearInterval(readingInterval);
        readingInterval = null;
    }

    readingRunning = false;
}


function resetReadingTimer() {

    stopReadingInterval();

    readingElapsed = 0;
    readingTimes[readingIndex] = 0;

    updateReadingTimer();
}


// Save Current Question Time
function saveReadingTime() {

    if (readingRunning) {
        readingElapsed += Date.now() - readingStartedAt;
        stopReadingInterval();
    }

    readingTimes[readingIndex] = readingElapsed;
}


// Previous Question
function previousReadingQuestion() {

    if (readingIndex <= 0) return;

    saveReadingTime();
    saveReadingProgress();

    readingIndex--;

    showReadingQuestion();
}


// Next Question
function nextReadingQuestion() {

    saveReadingTime();
     saveReadingProgress();

    if (readingIndex < readingQuestions.length - 1) {

        readingIndex++;

        showReadingQuestion();

    } else {

        showReadingResult();
    }
}


// Reading Result
function showReadingResult() {
localStorage.removeItem("readingProgress");
    stopReadingInterval();

    const totalCorrect = readingAnswered.reduce(
        (total, selected, index) => {
            return total +
                (selected === readingQuestions[index].answer ? 1 : 0);
        },
        0
    );

    const percentage = Math.round(
        totalCorrect / readingQuestions.length * 100
    );

    const totalTime = readingTimes.reduce(
        (total, time) => total + time,
        0
    );

    document.getElementById("reading-choices").hidden = true;
    document.getElementById("reading-question").hidden = true;
    document.getElementById("reading-instruction").hidden = true;
    document.getElementById("reading-feedback").hidden = true;
    document.getElementById("reading-previous-button").hidden = true;
    document.getElementById("reading-next-button").hidden = true;

    document.getElementById("reading-result").hidden = false;

    document.getElementById("reading-result-score").textContent =
        `正解数：${totalCorrect} / ${readingQuestions.length}`;

    document.getElementById("reading-result-percent").textContent =
        `正解率：${percentage}%`;

    document.getElementById("reading-result-total-time").textContent =
        `合計時間：${formatReadingTime(totalTime)}`;

    const timesArea = document.getElementById("reading-result-times");

    timesArea.innerHTML = "<h3>問題ごとの時間</h3>";

    readingTimes.forEach((time, index) => {

        const p = document.createElement("p");

        p.textContent =
            `問題 ${index + 1}：${formatReadingTime(time)}`;

        timesArea.appendChild(p);
    });
}


// Retry Reading
function startReadingAgain() {
    localStorage.removeItem("readingProgress");

    readingIndex = 0;

    readingAnswered = new Array(readingQuestions.length).fill(null);
    readingTimes = new Array(readingQuestions.length).fill(0);

    readingElapsed = 0;

    stopReadingInterval();

    document.getElementById("reading-choices").hidden = false;
    document.getElementById("reading-question").hidden = false;
    document.getElementById("reading-instruction").hidden = false;
    document.getElementById("reading-feedback").hidden = false;
    document.getElementById("reading-previous-button").hidden = false;
    document.getElementById("reading-next-button").hidden = false;

    showReadingQuestion();
}
function toggleWordDetails() {

    const toggle = document.getElementById("detail-toggle");
    const details = document.getElementById("word-details");
    const status = document.getElementById("detail-toggle-status");

    if (toggle.checked) {
        details.hidden = false;  
    } else {
        details.hidden = true;
    }
}
