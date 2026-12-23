



// ==============================
// HTMLの要素を取得
// ==============================

const todoInput = document.getElementById("todoInput");
const dateInput = document.getElementById("dateInput");
const categoryInput = document.getElementById("categoryInput");
const customCategoryInput = document.getElementById("customCategoryInput");
const addButton = document.getElementById("addButton");
const todoList = document.getElementById("todoList");
const countText = document.getElementById("countText");

const fortuneButton = document.getElementById("fortuneButton");
const roulette = document.getElementById("roulette");
const rouletteRank = document.getElementById("rouletteRank");
const fortuneList = document.getElementById("fortuneList");
const fortuneDate = document.getElementById("fortuneDate");

// ==============================
// ジャンルごとの絵文字
// ==============================

const categoryEmojis = {
    "勉強": "📚",
    "仕事": "💻",
    "家庭": "🏠",
    "買い物": "🛍️",
    "旅行": "✈️",
    "プライベート": "🌷",
    "その他": "✨"
};

// ==============================
// タスクの読み込み
// ==============================

let todos = [];

try {
    const savedTodos = JSON.parse(localStorage.getItem("todos"));
    todos = Array.isArray(savedTodos) ? savedTodos : [];
} catch (error) {
    todos = [];
}

// 昔のデータにジャンルがない場合の補完
todos = todos.map(todo => {
    if (!todo.category) {
        todo.category = "その他";
    }

    return todo;
});

// ==============================
// 日付に関する処理
// ==============================

function getTodayString() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// 今日から期限までの日数を計算
function getDaysUntil(date) {
    const today = new Date(getTodayString() + "T00:00:00");
    const deadline = new Date(date + "T00:00:00");

    return Math.round(
        (deadline - today) / (1000 * 60 * 60 * 24)
    );
}

// ==============================
// タスクの保存
// ==============================

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function getCategoryEmoji(category) {
    return categoryEmojis[category] || "✨";
}

// ==============================
// 「その他」の自由入力
// ==============================

categoryInput.addEventListener("change", () => {
    customCategoryInput.hidden =
        categoryInput.value !== "その他";

    customCategoryInput.value = "";
});

// ==============================
// タスクの追加
// ==============================

function addTodo() {
    const title = todoInput.value.trim();
    const date = dateInput.value;

    let category = categoryInput.value;

    if (title === "") {
        alert("やることを入力してください。");
        return;
    }

    if (category === "その他") {
        const customCategory = customCategoryInput.value.trim();

        if (customCategory !== "") {
            category = customCategory;
        }
    }

    const newTodo = {
        id: Date.now() + Math.random(),
        title: title,
        date: date,
        category: category,
        completed: false
    };

    todos.push(newTodo);

    saveTodos();
    displayTodos();

    todoInput.value = "";
    dateInput.value = "";
    customCategoryInput.value = "";
    customCategoryInput.hidden = true;
    categoryInput.value = "勉強";
}

// ==============================
// タスクの表示
// ==============================

function displayTodos() {
    todoList.innerHTML = "";

    // 期限が近い順に並べる
    const sortedTodos = [...todos].sort((a, b) => {
        if (!a.date && !b.date) return 0;
        if (!a.date) return 1;
        if (!b.date) return -1;

        return a.date.localeCompare(b.date);
    });

    // 件数表示
    const remaining = todos.filter(todo => !todo.completed).length;

    countText.textContent =
        `残り ${remaining}件 / 全 ${todos.length}件`;

    // タスクがない場合
    if (todos.length === 0) {
        const emptyMessage = document.createElement("li");

        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "まだやることがありません。";

        todoList.appendChild(emptyMessage);
        return;
    }

    sortedTodos.forEach(todo => {
        const li = document.createElement("li");
        li.className = "todo-item";

        if (todo.completed) {
            li.classList.add("completed");
        }

        // 期限の状態を確認
        let deadlineMessage = "";

        if (todo.date && !todo.completed) {
            const days = getDaysUntil(todo.date);

            if (days < 0) {
                li.classList.add("overdue");
                deadlineMessage = "期限切れ";
            } else if (days === 0) {
                li.classList.add("warning");
                deadlineMessage = "今日が期限！";
            } else if (days <= 7) {
                li.classList.add("warning");
                deadlineMessage = `あと${days}日！`;
            }
        }

        // 完了チェックボックス
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = todo.completed;

        checkbox.addEventListener("change", () => {
            todo.completed = checkbox.checked;

            saveTodos();
            displayTodos();
        });

        // タスクの内容
        const content = document.createElement("div");
        content.className = "todo-content";

        const title = document.createElement("div");
        title.className = "todo-title";
        title.textContent = todo.title;

        const info = document.createElement("div");
        info.className = "todo-info";

        // ジャンル
        const category = document.createElement("span");

        category.textContent =
            `${getCategoryEmoji(todo.category)} ${todo.category}`;

        info.appendChild(category);

        // 期限
        if (todo.date) {
            const date = document.createElement("span");

            date.textContent = `期限：${todo.date}`;

            info.appendChild(date);
        }

        // 期限の注意表示
        if (deadlineMessage !== "") {
            const message = document.createElement("span");

            message.className = "deadline-message";
            message.textContent = deadlineMessage;

            info.appendChild(message);
        }

        content.appendChild(title);
        content.appendChild(info);

        // 編集ボタン
        const editButton = document.createElement("button");

        editButton.className = "edit-button";
        editButton.textContent = "編集";

        editButton.addEventListener("click", () => {
            editTodo(todo, li);
        });

        // 削除ボタン
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";
        deleteButton.textContent = "削除";

        deleteButton.addEventListener("click", () => {
            todos = todos.filter(item => item.id !== todo.id);

            saveTodos();
            displayTodos();
        });

        const buttons = document.createElement("div");
        buttons.className = "todo-buttons";

        buttons.appendChild(editButton);
        buttons.appendChild(deleteButton);

        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(buttons);

        todoList.appendChild(li);
    });
}

// ==============================
// タスクの編集
// ==============================

function editTodo(todo, li) {
    li.innerHTML = "";

    const editArea = document.createElement("div");
    editArea.className = "edit-area";

    // タスク名
    const titleInput = document.createElement("input");

    titleInput.type = "text";
    titleInput.value = todo.title;
    titleInput.placeholder = "やること";

    // 期限
    const editDate = document.createElement("input");

    editDate.type = "date";
    editDate.value = todo.date || "";

    // ジャンル
    const editCategory = document.createElement("select");

    const categories = [
        "勉強",
        "仕事",
        "家庭",
        "買い物",
        "旅行",
        "プライベート",
        "その他"
    ];

    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category;
        option.textContent =
            `${getCategoryEmoji(category)} ${category}`;

        editCategory.appendChild(option);
    });

    // 自由入力で作ったジャンルも追加
    if (!categories.includes(todo.category)) {
        const option = document.createElement("option");

        option.value = todo.category;
        option.textContent = `✨ ${todo.category}`;

        editCategory.appendChild(option);
    }

    editCategory.value = todo.category;

    // その他の自由入力欄
    const customInput = document.createElement("input");

    customInput.type = "text";
    customInput.placeholder = "ジャンルを入力";

    customInput.value = categories.includes(todo.category)
        ? ""
        : todo.category;

    customInput.hidden = editCategory.value !== "その他";

    editCategory.addEventListener("change", () => {
        customInput.hidden =
            editCategory.value !== "その他";

        customInput.value = "";
    });

    // ボタン部分
    const buttonArea = document.createElement("div");
    buttonArea.className = "edit-buttons";

    // 保存ボタン
    const saveButton = document.createElement("button");

    saveButton.className = "save-button";
    saveButton.textContent = "保存";

    saveButton.addEventListener("click", () => {
        const newTitle = titleInput.value.trim();

        if (newTitle === "") {
            alert("タスク名を入力してください。");
            return;
        }

        let newCategory = editCategory.value;

        if (
            newCategory === "その他" &&
            customInput.value.trim() !== ""
        ) {
            newCategory = customInput.value.trim();
        }

        todo.title = newTitle;
        todo.date = editDate.value;
        todo.category = newCategory;

        saveTodos();
        displayTodos();
    });

    // キャンセルボタン
    const cancelButton = document.createElement("button");

    cancelButton.className = "cancel-button";
    cancelButton.textContent = "キャンセル";

    cancelButton.addEventListener("click", () => {
        displayTodos();
    });

    buttonArea.appendChild(saveButton);
    buttonArea.appendChild(cancelButton);

    editArea.appendChild(titleInput);
    editArea.appendChild(editDate);
    editArea.appendChild(editCategory);
    editArea.appendChild(customInput);
    editArea.appendChild(buttonArea);

    li.appendChild(editArea);
}

// ==============================
// 今日の運勢
// ==============================

// 日付とジャンルから結果を決める
function getFortuneNumber(category) {
    const text = getTodayString() + category;

    let number = 0;

    for (let i = 0; i < text.length; i++) {
        number = (number * 31 + text.charCodeAt(i)) >>> 0;
    }

    return number;
}

// 占いの内容
const fortunes = [
    {
        rank: "大吉",
        message: "今日は何事にも前向きに挑戦できそう！"
    },
    {
        rank: "中吉",
        message: "落ち着いて行動すると良いことがありそう。"
    },
    {
        rank: "小吉",
        message: "小さな幸せを見つけられる一日になりそう。"
    },
    {
        rank: "吉",
        message: "いつも通りの努力が実を結びそう。"
    },
    {
        rank: "末吉",
        message: "焦らずマイペースに過ごしてみよう。"
    },
    {
        rank: "凶",
        message: "無理をせず、慎重に過ごすのがおすすめ。"
    }
];

// ジャンルごとの一言
const fortuneCategories = [
    {
        name: "💰 お金運",
        key: "お金",
        messages: [
            "買う前に本当に必要か考えてみよう。",
            "貯金を始めるのに良いタイミングかも。",
            "お金の使い方を見直すと発見がありそう。",
            "欲しいものは少し考えてから決めよう。"
        ]
    },
    {
        name: "💕 恋愛運",
        key: "恋愛",
        messages: [
            "笑顔であいさつすると良いことがあるかも。",
            "相手の話をよく聞くことが大切。",
            "素直な気持ちを大切にしてみよう。",
            "友達との会話を楽しもう！"
        ]
    },
    {
        name: "📚 勉強運",
        key: "勉強",
        messages: [
            "苦手なことに少しだけ挑戦してみよう。",
            "集中できる時間を作ると効率アップ！",
            "復習をすると理解が深まりそう。",
            "分からないことは早めに質問してみよう。"
        ]
    },
    {
        name: "🍀 健康運",
        key: "健康",
        messages: [
            "ゆっくり休む時間も大切にしよう。",
            "水分補給を忘れずに過ごそう。",
            "気分転換に外の空気を吸ってみよう。",
            "規則正しい生活を意識してみよう。"
        ]
    }
];

// 占い結果を表示する
function showFortune() {
    const today = getTodayString();

    fortuneDate.textContent = today + " の運勢";
    fortuneDate.hidden = false;

    // 全体の運勢
    const todayNumber = getFortuneNumber("今日全体");
    const todayFortune = fortunes[todayNumber % fortunes.length];

    // 全体の運勢カード
    const mainFortune = document.createElement("div");
    mainFortune.className = "main-fortune";

    const mainRank = document.createElement("div");
    mainRank.className = "main-fortune-rank";
    mainRank.textContent = `🌸 ${todayFortune.rank} 🌸`;

    const mainMessage = document.createElement("div");
    mainMessage.className = "main-fortune-message";
    mainMessage.textContent = todayFortune.message;

    mainFortune.appendChild(mainRank);
    mainFortune.appendChild(mainMessage);

    fortuneList.appendChild(mainFortune);

    // ジャンル別の一言
    const categoryGrid = document.createElement("div");
    categoryGrid.className = "fortune-grid";

    fortuneCategories.forEach(category => {
        const number = getFortuneNumber(category.key);

        const messageIndex =
            number % category.messages.length;

        const card = document.createElement("div");
        card.className = "fortune-card";

        const categoryName = document.createElement("div");
        categoryName.className = "fortune-category";
        categoryName.textContent = category.name;

        const message = document.createElement("div");
        message.className = "fortune-message";
        message.textContent = category.messages[messageIndex];

        card.appendChild(categoryName);
        card.appendChild(message);

        categoryGrid.appendChild(card);
    });

    fortuneList.appendChild(categoryGrid);

    fortuneList.hidden = false;
}

// ==============================
// ルーレットを回す
// ==============================

function startRoulette() {

    // 連続で押せないようにする
    fortuneButton.disabled = true;
    fortuneButton.textContent = "占い中...";

    // ルーレットを表示
    roulette.hidden = false;
    roulette.classList.add("spinning");

    // 結果を一度空にする
    fortuneList.innerHTML = "";
    fortuneList.hidden = true;
    fortuneDate.hidden = true;

    // ルーレットで表示する運勢
    let count = 0;

    const finalNumber = getFortuneNumber("今日全体");
    const finalFortune = fortunes[finalNumber % fortunes.length];

    // 運勢を次々に切り替える
    const rouletteTimer = setInterval(() => {

        const randomIndex = Math.floor(
            Math.random() * fortunes.length
        );

        rouletteRank.textContent =
            fortunes[randomIndex].rank;

        count++;

        // 約2秒後に止める
        if (count >= 18) {
            clearInterval(rouletteTimer);

            roulette.classList.remove("spinning");

            // 最終結果を表示
            rouletteRank.textContent = finalFortune.rank;

            // 少し待ってから詳しい結果を表示
            setTimeout(() => {
                showFortune();

                fortuneButton.textContent = "今日の占い結果";
                fortuneButton.disabled = true;

            }, 600);
        }

    }, 120);
}

// ==============================
// ボタンやキーの操作
// ==============================

// タスク追加ボタン
addButton.addEventListener("click", addTodo);

// Enterキーでも追加
todoInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTodo();
    }
});

// 占いボタン
fortuneButton.addEventListener("click", startRoulette);

// ==============================
// 最初の表示
// ==============================

saveTodos();
displayTodos();
