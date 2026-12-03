# Як влаштований Bitlynn

Карта репозиторію: що де лежить, як частини пов'язані між собою і який файл відкрити, щоб щось змінити.
Що змінилося останнім часом, дивись у [CHANGELOG.md](../CHANGELOG.md). Як перевірити руками — [TESTING.md](TESTING.md). План сюжету й випадкових подій — [STORY_PLAN.md](STORY_PLAN.md).

## Як запустити

| Спосіб | Коли | Як |
|---|---|---|
| **Один файл** | швидко подивитись і потестити | подвійний клік по `Bitlynn.html` у корені |
| Лаунчер | вікно розміром із телефон | подвійний клік по `start-bitlynn.ps1` (або «Запустити з PowerShell») |
| Режим розробки | правиш код і хочеш бачити зміни одразу | `npm run dev`, потім http://localhost:3000 |

`Bitlynn.html` — це весь застосунок в одному файлі: код, стилі, шрифти й картинки всередині. Він не потребує
ні сервера, ні інтернету (перевірено в Chrome; Edge працює на тому ж рушії). Його можна переслати комусь чи
покласти на флешку. Прогрес (біти, XP, ранг) браузер зберігає окремо від версії, запущеної лаунчером.

Перезібрати файл після змін у коді: `npm run html` (близько хвилини).

**Режим розробника:** допиши `?dev=1` до адреси (наприклад, `Bitlynn.html?dev=1`). Відкриється панель, де
можна змінити ранг, додати біти, відкрити все або скинути прогрес.

## Папки верхнього рівня

```
STEM School/
├── Bitlynn.html          ← весь застосунок одним файлом (збирається командою npm run html)
├── start-bitlynn.ps1     ← лаунчер для Windows
├── src/                  ← увесь код застосунку
│   ├── app/              ← вхід Next.js: сторінка, шрифти, глобальні стилі
│   ├── components/
│   │   ├── mobile/       ← квартира: кімнати, герой, стіл, ПК BitOS, магазин, профіль
│   │   ├── arcade/       ← аркади: сесія гри, питання, результат, правила, дані й прогрес
│   │   │   └── games/    ← самі ігри: Змійка, Лабіринт, Лови
│   │   └── fx/           ← піксельні ефекти (спалахи, конфеті)
│   ├── content/          ← дані сюжету в JSON: навички, моменти актів, об'єкти кімнат, що «вмикаються»
│   ├── story/            ← сюжетний рушій: стан, тригери, сірі/кольорові об'єкти кімнати, сцена МІРИ
│   ├── skills/           ← яка навичка засвоєна після якого уроку
│   └── lib/              ← events.ts (події між частинами), safeStorage.ts, pixelfx/ (не правимо руками)
├── tools/                ← службові скрипти (збірка Bitlynn.html)
├── docs/                 ← ця документація
├── value of school/      ← логотипи; Пісочниця/ — старі HTML-прототипи ігор (не в Git)
├── References/           ← референси дизайну, PDF з концептами кімнат (не в Git)
└── package.json, next.config.mjs, tailwind.config.ts, tsconfig.json … ← налаштування
```

Папки, які створюються самі й не лежать у Git: `node_modules/` (бібліотеки, `npm install`), `.next/` та
`.next-html/` (результати збірки).

## Як частини пов'язані

```mermaid
flowchart TD
  page["app/page.tsx"] --> App["mobile/MobileApp<br/>маршрути між екранами"]
  App --> Room["RoomScreen<br/>4 кімнати, герой"]
  App --> Desk["DeskScreen<br/>за столом"]
  App --> OS["BitOSScreen<br/>ПК: 4 застосунки"]
  OS --> Learn["LearnScreen<br/>вибір напрямку"]
  OS --> Arcade["ArcadeScreen<br/>список ігор"]
  OS --> Shop["Shop / Profile"]
  Arcade --> Session["arcade/GameSession<br/>одна партія"]
  Session --> Start["StartScreen"] & Games["games/: Snake, Maze, Catch"] & Q["QuestionSheet"] & Result["ResultScreen"]
  Q & Result & Games --> FX["fx/PixelFx"] --> Lib["lib/pixelfx"]
  Store[("useArcadeStore<br/>XP, біти, ранг, Хвиля,<br/>покупки → localStorage")]
  Room & OS & Shop & Session & Result -.-> Store
  Tokens["arcade/tokens.ts<br/>кольори, ранги, ціни"] -.-> Store
  Bank["arcade/questions.ts<br/>питання"] -.-> Session
```

Шлях дитини: **кімната → «Сісти за комп'ютер» → стіл → «Увімкнути ПК» → BitOS → Аркади → гра → питання →
результат → назад у кімнату**. Перемикає екрани `MobileApp.tsx`, а все, що треба пам'ятати між запусками,
зберігає `useArcadeStore.ts` у `localStorage` браузера.

## Де що міняти

| Хочу змінити… | Файл |
|---|---|
| питання, відповіді, підказки, слова для «Лови» | `src/components/arcade/questions.ts` |
| кольори, ранги (скільки XP), ціни, нагороди | `src/components/arcade/tokens.ts` |
| як рахуються XP, біти, Хвиля, що зберігається | `src/components/arcade/useArcadeStore.ts` |
| кнопки, іконки, шрифти, аватар аксолотля | `src/components/arcade/ui.tsx` |
| звуки й вібрацію | `src/components/arcade/arcadeAudio.ts` |
| хід партії: скільки кроків, коли питання | `src/components/arcade/GameSession.tsx` |
| екран результату / шторку питання / паузу / старт | `ResultScreen.tsx` / `QuestionSheet.tsx` / `PauseSheet.tsx` / `StartScreen.tsx` |
| правила й поле конкретної гри | `src/components/arcade/games/SnakeGame.tsx`, `MazeGame.tsx`, `CatchGame.tsx` |
| малювання полів ігор (блоки, перлини, кубики) | `src/components/arcade/games/pixel.ts` |
| кімнати, що вони відкривають | `src/components/mobile/RoomScreen.tsx` |
| бульбашки й лампи в кімнатах | `src/components/mobile/ambienceConfig.ts` |
| що герой робить сам (чухається, позіхає) | `src/components/mobile/idleConfig.ts` |
| мультик «сісти за комп'ютер» | `src/components/mobile/sitScene.ts` |
| швидкість переходів між кімнатами | `src/components/mobile/roomMotion.ts` |
| застосунки на ПК | `src/components/mobile/BitOSScreen.tsx` |
| магазин і профіль | `src/components/mobile/ShopProfileScreens.tsx` |
| піксельні ефекти та їхні кольори | `src/components/fx/PixelFx.tsx` |
| назву сторінки, шрифти | `src/app/layout.tsx` |
| які уроки дають навичку і скільки треба відповісти з першої спроби | `src/content/skills.json` |
| тексти сцен МІРИ, вибір, що вмикає момент і коли він настає | `src/content/story/act1.json`, `act2.json`, `act3.json` |
| у якій кімнаті грають сцени акту | поле `room` угорі файлу акту (0 Капсула, 1 Студія, 2 Dev-лофт, 3 Купол) |
| які об'єкти кімнати (вікно, лампа, монітор…) стають кольоровими, де вони на малюнку, який момент їх вмикає, наскільки сіра й темна кімната на старті | `src/content/rooms/room-lights.json` |
| випадкові події: тексти, кімната, як часто, пауза між повторами, шанс кімнати | `src/content/events/room-events.json` |
| як виглядає сцена (картка, «Пропустити», ліміт 30 с) | `src/story/StoryScene.tsx` |

Файли з назвами на кшталт `…Config.ts`, `sitScene.ts`, `roomMotion.ts` зроблені саме для того, щоб
підкручувати числа: усі налаштування в них зібрані вгорі з коментарями українською.
`art.generated.ts` створений автоматично з дизайну, руками його не редагують.

## Усі файли коду

**`src/app/`** — вхід Next.js.
- `layout.tsx` — HTML-обгортка, назва сторінки, підключення шрифтів (Inter, Manrope, Rubik, JetBrains Mono, Pixelify Sans).
- `page.tsx` — показує `MobileApp`.
- `globals.css` — глобальні стилі й класи кнопок аркад.

**`src/components/mobile/`** — квартира.
- `MobileApp.tsx` — головний компонент: який екран зараз відкритий і як між ними переходити.
- `RoomScreen.tsx` — чотири кімнати (Капсула, Студія, Dev-лофт, Купол), ранг відкриває кімнати й ігри.
- `DeskScreen.tsx` — вид «за столом», кнопка «Увімкнути ПК».
- `BitOSScreen.tsx` — екран ПК: Навчання, Аркади, Магазин, Профіль і Хвиля тижня.
- `LearnArcadeScreens.tsx` — вибір напрямку навчання і список ігор.
- `ShopProfileScreens.tsx` — магазин декору й улюбленців, профіль (колір героя).
- `DevPanel.tsx` — прихована панель розробника (`?dev=1`).
- `HeroSprite.tsx`, `IdleActor.tsx`, `Sleeper.tsx`, `PixelChair.tsx` — герой, його рухи, сон і стілець.
- `useRoomWalker.ts`, `useSitScene.ts`, `tween.ts`, `loop.ts` — як рухається герой і як працюють анімації.
- `kit.tsx` — піксель-арт кімнат і спільні дрібниці для екранів квартири.
- `ambienceConfig.ts`, `idleConfig.ts`, `heroAnim.ts`, `roomMotion.ts`, `sitScene.ts` — налаштування (числа).
- `art.generated.ts` — піксель-арт, згенерований з дизайну.
- `route.ts` — «гра дня».

**`src/components/arcade/`** — аркади.
- `GameSession.tsx` — одна партія від старту до результату; спершу повертає питання, де були помилки.
- `StartScreen.tsx`, `QuestionSheet.tsx`, `PauseSheet.tsx`, `ResultScreen.tsx`, `InfoScreens.tsx` — п'ять спільних екранів (старт, питання, пауза, результат, Хвиля та правила).
- `useArcadeStore.ts` — увесь прогрес дитини і його збереження.
- `tokens.ts` — дизайн-токени, ранги, ціни, правила нагород.
- `questions.ts` — банк питань (Python, Web, Логіка) і категорії для «Лови».
- `ui.tsx` — кнопки, іконки, аксолотль, лічильники.
- `arcadeAudio.ts` — звуки й вібрація.
- `axolotlSprite.ts` — піксельний спрайт аксолотля.
- `GamePreview.tsx` — маленькі прев'ю ігор.

**`src/components/arcade/games/`** — самі ігри.
- `SnakeGame.tsx` — Змійка (поле 16×16), `MazeGame.tsx` — Підводний лабіринт, `CatchGame.tsx` — Лови.
- `pixel.ts` — малювання полів, `useSwipe.ts` — свайпи і стрілки, `types.ts` — що гра отримує від сесії.

**`src/components/fx/PixelFx.tsx`** — програє піксельний ефект поверх екрана. **`src/lib/pixelfx/`** — сама
бібліотека ефектів (MIT); як додати новий ефект, написано в її `README.md`.

**Сюжет.** Уроки нічого не знають про сюжет: коли дитина засвоїла навичку, урок лише надсилає подію
`skillMastered` (`src/lib/events.ts`), а сюжетний рушій її ловить.
- `src/skills/mastery.ts` — правило «навичку засвоєно» (за `skills.json`).
- `src/story/engine.ts` — чисті функції: який момент готовий, хто чекає прапорця, що дає перегляд чи пропуск.
- `src/story/storyStore.ts` — стан сюжету (`bitlynn-story-v1` у localStorage, з номером версії).
- `src/story/migrate.ts` — як старе збереження перетворюється на нове.
- `src/story/content.ts` — читає JSON з `src/content/`; `types.ts` — формат моментів і стану.
- `src/story/randomEvents.ts` — випадкові події: хто може статися, вибір події, пауза між повторами (у запусках, без годинника).
- `src/story/RoomLights.tsx` — сірий темний шар поверх малюнка кімнати; об'єкт, чий момент настав, стає звичайним (без сяйва).
- `src/story/StoryScene.tsx` — сцена МІРИ або Лінн поверх кімнати (і для моментів, і для випадкових подій).
- `src/story/StoryDevSection.tsx` — вкладка «Сюжет» у панелі розробника (`?dev=1`).
- `*.test.ts` поруч із кодом — тести, запуск `npm test`.

**`tools/build-html.mjs`** — збирає `Bitlynn.html`.

## Інші файли в корені

- `start-bitlynn.ps1` — лаунчер: збирає застосунок і відкриває вікно-телефон; журнали в `%LOCALAPPDATA%\Bitlynn`.
- `TEST_INFRA.md`, `SKILL.md.txt`, `ios_video.mp4`, `gemini_generated_video_ab2d5517.mp4` — лишилися від
  попередньої версії проєкту і до теперішнього коду не стосуються.
