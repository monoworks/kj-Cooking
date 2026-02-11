/**
 * レシピファインダー - メインアプリケーション
 * TheMealDB API を使用した食材ベースのレシピ検索アプリ
 */

// ============================================
// 食材データ定義（日本語名・英語名・カテゴリ・絵文字）
// ============================================
const INGREDIENT_CATEGORIES = [
    {
        id: 'meat',
        name: '肉',
        emoji: '🥩',
        ingredients: [
            { ja: '鶏肉', en: 'Chicken', emoji: '🍗' },
            { ja: '鶏むね肉', en: 'Chicken Breast', emoji: '🍗' },
            { ja: '鶏もも肉', en: 'Chicken Thighs', emoji: '🍗' },
            { ja: '牛肉', en: 'Beef', emoji: '🥩' },
            { ja: '牛ひき肉', en: 'Minced Beef', emoji: '🥩' },
            { ja: '豚肉', en: 'Pork', emoji: '🐷' },
            { ja: 'ラム肉', en: 'Lamb', emoji: '🐑' },
            { ja: 'ベーコン', en: 'Bacon', emoji: '🥓' },
            { ja: 'ソーセージ', en: 'Sausages', emoji: '🌭' },
            { ja: 'ハム', en: 'Ham', emoji: '🍖' },
        ]
    },
    {
        id: 'seafood',
        name: '魚介',
        emoji: '🐟',
        ingredients: [
            { ja: 'サーモン', en: 'Salmon', emoji: '🐟' },
            { ja: 'ツナ', en: 'Tuna', emoji: '🐟' },
            { ja: 'エビ', en: 'Prawns', emoji: '🦐' },
            { ja: '白身魚', en: 'White Fish', emoji: '🐠' },
            { ja: 'タラ', en: 'Cod', emoji: '🐟' },
            { ja: 'サバ', en: 'Mackerel', emoji: '🐟' },
            { ja: 'ムール貝', en: 'Mussels', emoji: '🦪' },
            { ja: 'イカ', en: 'Squid', emoji: '🦑' },
        ]
    },
    {
        id: 'vegetables',
        name: '野菜',
        emoji: '🥬',
        ingredients: [
            { ja: 'トマト', en: 'Tomatoes', emoji: '🍅' },
            { ja: '玉ねぎ', en: 'Onions', emoji: '🧅' },
            { ja: 'にんじん', en: 'Carrots', emoji: '🥕' },
            { ja: 'じゃがいも', en: 'Potatoes', emoji: '🥔' },
            { ja: 'ブロッコリー', en: 'Broccoli', emoji: '🥦' },
            { ja: 'ほうれん草', en: 'Spinach', emoji: '🥬' },
            { ja: 'きのこ', en: 'Mushrooms', emoji: '🍄' },
            { ja: 'ピーマン', en: 'Green Pepper', emoji: '🫑' },
            { ja: 'なす', en: 'Aubergine', emoji: '🍆' },
            { ja: 'ズッキーニ', en: 'Courgettes', emoji: '🥒' },
            { ja: 'キャベツ', en: 'Cabbage', emoji: '🥬' },
            { ja: 'レタス', en: 'Lettuce', emoji: '🥬' },
            { ja: 'アボカド', en: 'Avocado', emoji: '🥑' },
            { ja: 'にんにく', en: 'Garlic', emoji: '🧄' },
        ]
    },
    {
        id: 'dairy',
        name: '卵・乳製品',
        emoji: '🥚',
        ingredients: [
            { ja: '卵', en: 'Eggs', emoji: '🥚' },
            { ja: 'チーズ', en: 'Cheese', emoji: '🧀' },
            { ja: 'バター', en: 'Butter', emoji: '🧈' },
            { ja: '牛乳', en: 'Milk', emoji: '🥛' },
            { ja: 'クリーム', en: 'Cream', emoji: '🍦' },
            { ja: 'ヨーグルト', en: 'Yogurt', emoji: '🍶' },
            { ja: 'モッツァレラ', en: 'Mozzarella', emoji: '🧀' },
            { ja: 'パルメザン', en: 'Parmesan', emoji: '🧀' },
        ]
    },
    {
        id: 'grains',
        name: '穀物・麺',
        emoji: '🍝',
        ingredients: [
            { ja: 'パスタ', en: 'Spaghetti', emoji: '🍝' },
            { ja: 'ペンネ', en: 'Penne Rigate', emoji: '🍝' },
            { ja: '米', en: 'Rice', emoji: '🍚' },
            { ja: 'うどん', en: 'Udon Noodles', emoji: '🍜' },
            { ja: 'パン', en: 'Bread', emoji: '🍞' },
            { ja: '小麦粉', en: 'Flour', emoji: '🌾' },
            { ja: 'パン粉', en: 'Breadcrumbs', emoji: '🍞' },
        ]
    }
];

// ============================================
// API設定
// ============================================
const API_BASE = 'https://www.themealdb.com/api/json/v1/1';

// ============================================
// グローバル状態
// ============================================
let selectedIngredients = new Set();

// ============================================
// DOM要素のキャッシュ
// ============================================
const DOM = {
    categoriesContainer: document.getElementById('categoriesContainer'),
    selectedCount: document.getElementById('selectedCount'),
    searchBtn: document.getElementById('searchBtn'),
    clearBtn: document.getElementById('clearBtn'),
    resultsSection: document.getElementById('resultsSection'),
    resultsDesc: document.getElementById('resultsDesc'),
    loading: document.getElementById('loading'),
    noResults: document.getElementById('noResults'),
    recipesGrid: document.getElementById('recipesGrid'),
    modalOverlay: document.getElementById('modalOverlay'),
    modalContent: document.getElementById('modalContent'),
    modalClose: document.getElementById('modalClose'),
};

// ============================================
// 初期化
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    renderCategories();
    setupEventListeners();
});

/**
 * 食材カテゴリをレンダリング
 */
function renderCategories() {
    DOM.categoriesContainer.innerHTML = INGREDIENT_CATEGORIES.map(category => `
        <div class="category-card" id="category-${category.id}">
            <div class="category-title">
                <span class="category-emoji">${category.emoji}</span>
                ${category.name}
            </div>
            <div class="ingredients-grid">
                ${category.ingredients.map(ing => `
                    <div class="ingredient-item">
                        <input type="checkbox" 
                               id="ing-${ing.en.replace(/\s+/g, '_')}" 
                               value="${ing.en}" 
                               data-ja="${ing.ja}"
                               onchange="handleIngredientChange(this)">
                        <label class="ingredient-label" for="ing-${ing.en.replace(/\s+/g, '_')}">
                            <span class="ingredient-check"></span>
                            <span class="ingredient-emoji">${ing.emoji}</span>
                            <span>${ing.ja}</span>
                        </label>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

/**
 * イベントリスナー設定
 */
function setupEventListeners() {
    // レシピ検索ボタン
    DOM.searchBtn.addEventListener('click', searchRecipes);

    // 選択クリアボタン
    DOM.clearBtn.addEventListener('click', clearSelection);

    // モーダル閉じるボタン
    DOM.modalClose.addEventListener('click', closeModal);

    // モーダルオーバーレイクリックで閉じる
    DOM.modalOverlay.addEventListener('click', (e) => {
        if (e.target === DOM.modalOverlay) closeModal();
    });

    // Escキーでモーダルを閉じる
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

/**
 * 食材チェックボックス変更ハンドラ
 */
function handleIngredientChange(checkbox) {
    if (checkbox.checked) {
        selectedIngredients.add(checkbox.value);
    } else {
        selectedIngredients.delete(checkbox.value);
    }
    updateSelectedCount();
}

/**
 * 選択数を更新
 */
function updateSelectedCount() {
    DOM.selectedCount.textContent = selectedIngredients.size;
    DOM.searchBtn.disabled = selectedIngredients.size === 0;
}

/**
 * 選択をクリア
 */
function clearSelection() {
    selectedIngredients.clear();
    document.querySelectorAll('.ingredient-item input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });
    updateSelectedCount();
    DOM.resultsSection.style.display = 'none';
}

// ============================================
// API連携 & レシピ検索
// ============================================

/**
 * レシピ検索メイン処理
 */
async function searchRecipes() {
    if (selectedIngredients.size === 0) return;

    // UI状態更新
    DOM.resultsSection.style.display = 'block';
    DOM.loading.style.display = 'block';
    DOM.noResults.style.display = 'none';
    DOM.recipesGrid.innerHTML = '';

    // 結果セクションにスクロール
    DOM.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
        // 各食材でAPIを呼び出し
        const ingredientArray = Array.from(selectedIngredients);
        const promises = ingredientArray.map(ing =>
            fetch(`${API_BASE}/filter.php?i=${encodeURIComponent(ing)}`)
                .then(res => res.json())
                .then(data => ({ ingredient: ing, meals: data.meals || [] }))
        );

        const results = await Promise.all(promises);

        // レシピをマッチ数でスコアリング
        const mealScores = new Map();

        results.forEach(({ ingredient, meals }) => {
            meals.forEach(meal => {
                if (!mealScores.has(meal.idMeal)) {
                    mealScores.set(meal.idMeal, {
                        id: meal.idMeal,
                        name: meal.strMeal,
                        thumb: meal.strMealThumb,
                        matchedIngredients: [],
                        matchCount: 0
                    });
                }
                const entry = mealScores.get(meal.idMeal);
                entry.matchedIngredients.push(ingredient);
                entry.matchCount++;
            });
        });

        // マッチ数で降順ソート
        let sortedMeals = Array.from(mealScores.values())
            .sort((a, b) => b.matchCount - a.matchCount);

        // 上位20件に制限
        sortedMeals = sortedMeals.slice(0, 20);

        DOM.loading.style.display = 'none';

        if (sortedMeals.length === 0) {
            DOM.noResults.style.display = 'block';
            DOM.resultsDesc.textContent = '';
            return;
        }

        // 各レシピの詳細を取得（難易度計算のため）
        const detailPromises = sortedMeals.map(meal =>
            fetch(`${API_BASE}/lookup.php?i=${meal.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data.meals && data.meals[0]) {
                        meal.details = data.meals[0];
                        meal.ingredientCount = countIngredients(data.meals[0]);
                        meal.difficulty = getDifficulty(meal.ingredientCount);
                    }
                    return meal;
                })
        );

        const detailedMeals = await Promise.all(detailPromises);

        // 結果の説明
        const selectedJa = ingredientArray.map(en => {
            for (const cat of INGREDIENT_CATEGORIES) {
                const found = cat.ingredients.find(i => i.en === en);
                if (found) return found.ja;
            }
            return en;
        });
        DOM.resultsDesc.textContent = `${selectedJa.join('、')} を使ったレシピが ${detailedMeals.length} 件見つかりました`;

        // カードをレンダリング
        renderRecipeCards(detailedMeals, ingredientArray);

    } catch (error) {
        console.error('レシピ検索エラー:', error);
        DOM.loading.style.display = 'none';
        DOM.noResults.style.display = 'block';
    }
}

/**
 * レシピの材料数をカウント
 */
function countIngredients(meal) {
    let count = 0;
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        if (ingredient && ingredient.trim()) {
            count++;
        }
    }
    return count;
}

/**
 * 難易度を判定
 */
function getDifficulty(ingredientCount) {
    if (ingredientCount <= 5) return { level: 'easy', label: '簡単', stars: '★☆☆', color: 'easy' };
    if (ingredientCount <= 10) return { level: 'medium', label: '普通', stars: '★★☆', color: 'medium' };
    return { level: 'hard', label: '上級', stars: '★★★', color: 'hard' };
}

/**
 * レシピカードをレンダリング
 */
function renderRecipeCards(meals, selectedIngredientNames) {
    DOM.recipesGrid.innerHTML = meals.map((meal, index) => {
        const difficulty = meal.difficulty || getDifficulty(0);
        const category = meal.details?.strCategory || '';
        const area = meal.details?.strArea || '';

        return `
            <div class="recipe-card" onclick="showRecipeDetail('${meal.id}')" style="animation-delay: ${index * 0.05}s">
                <div class="recipe-card-image-wrapper">
                    <img class="recipe-card-image" 
                         src="${meal.thumb}/preview" 
                         alt="${meal.name}"
                         loading="lazy">
                    ${meal.matchCount > 1 ? `<span class="recipe-card-match">🎯 ${meal.matchCount} 食材一致</span>` : ''}
                    ${category ? `<span class="recipe-card-category">${category}</span>` : ''}
                </div>
                <div class="recipe-card-body">
                    <h3 class="recipe-card-title">${meal.name}</h3>
                    <div class="recipe-card-meta">
                        <div class="recipe-card-difficulty difficulty-${difficulty.color}">
                            <span>${difficulty.stars}</span>
                            <span class="difficulty-label">${difficulty.label}</span>
                        </div>
                        ${area ? `<span class="recipe-card-area">🌍 ${area}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// レシピ詳細モーダル
// ============================================

/**
 * レシピ詳細を表示
 */
async function showRecipeDetail(mealId) {
    DOM.modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    // ローディング表示
    DOM.modalContent.innerHTML = `
        <div style="padding: 60px; text-align: center;">
            <div class="loading-spinner"></div>
            <p style="color: var(--text-secondary); margin-top: 16px;">レシピ詳細を読み込み中...</p>
        </div>
    `;

    try {
        const res = await fetch(`${API_BASE}/lookup.php?i=${mealId}`);
        const data = await res.json();

        if (!data.meals || !data.meals[0]) {
            throw new Error('レシピが見つかりません');
        }

        const meal = data.meals[0];
        const ingredientCount = countIngredients(meal);
        const difficulty = getDifficulty(ingredientCount);
        const ingredients = getIngredientsList(meal);

        DOM.modalContent.innerHTML = `
            <img class="modal-image" src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="modal-body">
                <h2 class="modal-title">${meal.strMeal}</h2>
                <div class="modal-tags">
                    <span class="modal-tag difficulty difficulty-${difficulty.color}-tag">${difficulty.stars} ${difficulty.label}</span>
                    ${meal.strCategory ? `<span class="modal-tag">${meal.strCategory}</span>` : ''}
                    ${meal.strArea ? `<span class="modal-tag">🌍 ${meal.strArea}</span>` : ''}
                    <span class="modal-tag">📝 材料 ${ingredientCount} 品目</span>
                </div>

                <h3 class="modal-section-title">🥘 材料</h3>
                <div class="modal-ingredients-list">
                    ${ingredients.map(ing => {
                        const isSelected = selectedIngredients.has(ing.name) || 
                            Array.from(selectedIngredients).some(sel => 
                                ing.name.toLowerCase().includes(sel.toLowerCase()) ||
                                sel.toLowerCase().includes(ing.name.toLowerCase())
                            );
                        return `
                            <div class="modal-ingredient ${isSelected ? 'highlighted' : ''}">
                                <img class="modal-ingredient-thumb" 
                                     src="https://www.themealdb.com/images/ingredients/${encodeURIComponent(ing.name)}-Small.png" 
                                     alt="${ing.name}"
                                     onerror="this.style.display='none'">
                                <span class="modal-ingredient-name">${ing.name}</span>
                                <span class="modal-ingredient-measure">${ing.measure}</span>
                            </div>
                        `;
                    }).join('')}
                </div>

                <h3 class="modal-section-title">📖 作り方</h3>
                <div class="modal-instructions">${meal.strInstructions || '手順情報なし'}</div>

                ${meal.strYoutube ? `
                    <a class="modal-youtube" href="${meal.strYoutube}" target="_blank" rel="noopener">
                        ▶ YouTube動画を見る
                    </a>
                ` : ''}
            </div>
        `;

    } catch (error) {
        console.error('レシピ詳細取得エラー:', error);
        DOM.modalContent.innerHTML = `
            <div style="padding: 60px; text-align: center;">
                <span style="font-size: 48px;">😢</span>
                <p style="color: var(--text-secondary); margin-top: 16px;">レシピの詳細を読み込めませんでした。</p>
            </div>
        `;
    }
}

/**
 * 材料リストを取得
 */
function getIngredientsList(meal) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const name = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (name && name.trim()) {
            ingredients.push({
                name: name.trim(),
                measure: (measure && measure.trim()) || ''
            });
        }
    }
    return ingredients;
}

/**
 * モーダルを閉じる
 */
function closeModal() {
    DOM.modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
}
