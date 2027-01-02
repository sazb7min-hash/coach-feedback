// Nexus Chat — Russian and English for the main screens. The game itself is written in Ukrainian: what is not in the list stays Ukrainian.
// Ukrainian|Russian|English; # stands for a number. Words written by players (class raw) are never touched.
const Lang = (() => {
  const LIST = `Чати|Чаты|Chats
Друзі|Друзья|Friends
Ігри|Игры|Games
Шортси|Шортсы|Shorts
Магазин|Магазин|Shop
Профіль|Профиль|Profile
Помічник|Помощник|Helper
Запросити|Пригласить|Invite
Реєстрація|Регистрация|Sign up
Вхід|Вход|Log in
Нікнейм|Никнейм|Nickname
Пароль|Пароль|Password
Твій герой|Твой герой|Your hero
Створити акаунт|Создать аккаунт|Create account
Увійти|Войти|Log in
Хвилинку…|Минутку…|One moment…
Підключення…|Подключение…|Connecting…
від # до # символів|от # до # символов|# to # characters
щонайменше # символів|не меньше # символов|at least # characters
Чат, друзі та спільний світ, який можна будувати разом.|Чат, друзья и общий мир, который можно строить вместе.|Chat, friends and a shared world to build together.
Запиши пароль, а потім створи код відновлення в профілі. Не використовуй пароль з інших сайтів.|Запиши пароль, а потом создай код восстановления в профиле. Не используй пароль с других сайтов.|Write your password down, then create a recovery code in your profile. Do not reuse a password from other sites.
Неправильний пароль.|Неправильный пароль.|Wrong password.
Гравця з таким ніком немає.|Игрока с таким ником нет.|There is no player with this nickname.
Такий нік уже зайнятий.|Такой ник уже занят.|This nickname is taken.
🌍 Загальний чат|🌍 Общий чат|🌍 Everyone
🗞️ Газета|🗞️ Газета|🗞️ News
Повідомлення для всіх|Сообщение для всех|Message to everyone
Повідомлення команді|Сообщение команде|Message to the team
Надіслати|Отправить|Send
Зберегти|Сохранить|Save
Поки тихо. Привітайся першим!|Пока тихо. Поздоровайся первым!|It is quiet here. Say hi first!
Тут бачите повідомлення лише ви двоє.|Эти сообщения видите только вы двое.|Only the two of you can see these messages.
Чат вашої команди. Домовтеся про гру!|Чат вашей команды. Договоритесь об игре!|Your team chat. Plan a game!
Відповісти|Ответить|Reply
Копіювати|Копировать|Copy
Скопійовано|Скопировано|Copied
Редагувати|Изменить|Edit
✏️ Редагуєш повідомлення|✏️ Меняешь сообщение|✏️ Editing a message
Видалити|Удалить|Delete
Видалити в обох|Удалить у обоих|Delete for both
Закріпити|Закрепить|Pin
Закріплено|Закреплено|Pinned
Відкріплено|Откреплено|Unpinned
Закрити|Закрыть|Close
Скасувати|Отмена|Cancel
Назад|Назад|Back
Мої наліпки|Мои стикеры|My stickers
Намалювати|Нарисовать|Draw
Намалюй свою наліпку або зроби її з фото гри (кнопка 📷 в іграх).|Нарисуй свой стикер или сделай его из фото игры (кнопка 📷 в играх).|Draw your own sticker or make one from a game photo (the 📷 button in games).
Кинути кубик|Бросить кубик|Roll a die
Опитування|Опрос|Poll
Нова наліпка|Новый стикер|New sticker
Додати собі|Добавить себе|Add to mine
Прибрати зі своїх|Убрать из своих|Remove from mine
Наліпка тепер і твоя!|Стикер теперь и твой!|The sticker is yours too!
Наблизити|Приблизить|Zoom
Наліпка|Стикер|Sticker
Зробити наліпку|Сделать стикер|Make a sticker
Фото|Фото|Photo
Підпис|Подпись|Caption
У загальний чат|В общий чат|To everyone
У чат команди|В чат команды|To the team
У шортси|В шортсы|To shorts
Фото надіслано|Фото отправлено|Photo sent
Дозволь мікрофон у налаштуваннях браузера, щоб записати голос.|Разреши микрофон в настройках браузера, чтобы записать голос.|Allow the microphone in the browser settings to record your voice.
до # с|до # с|up to # s
Запис уже видалено.|Запись уже удалена.|The recording is gone.
Не так швидко 🙂|Не так быстро 🙂|Not so fast 🙂
Поскаржитися|Пожаловаться|Report
Скарги|Жалобы|Reports
Скарга|Жалоба|Report
Скарг немає. Гарна компанія!|Жалоб нет. Хорошая компания!|No reports. Good company!
На гравця|На игрока|About
за повідомлення:|за сообщение:|for the message:
Ображає|Обижает|Insults
Погрожує|Угрожает|Threats
Погані слова|Плохие слова|Bad words
Спам|Спам|Spam
Просить пароль чи адресу|Просит пароль или адрес|Asks for a password or address
Інше|Другое|Something else
Якщо тобі страшно або погрожують, одразу розкажи дорослому, якому довіряєш.|Если тебе страшно или угрожают, сразу расскажи взрослому, которому доверяешь.|If you are scared or threatened, tell an adult you trust right away.
Скаргу надіслано. Можеш також заблокувати гравця.|Жалоба отправлена. Можешь ещё и заблокировать игрока.|Report sent. You can block the player as well.
Команда|Команда|Team
Рейтинг|Рейтинг|Ranking
Знайти гравця за ніком|Найти игрока по нику|Find a player by nickname
Інші гравці|Другие игроки|Other players
Хочуть дружити|Хотят дружить|Want to be friends
Твої запити|Твои запросы|Your requests
Результати|Результаты|Results
Нікого не знайдено.|Никого не найдено.|Nobody found.
Більше гравців поки немає.|Больше игроков пока нет.|No more players yet.
Друзів ще немає. Додай когось зі списку нижче.|Друзей ещё нет. Добавь кого-нибудь из списка ниже.|No friends yet. Add someone from the list below.
Додати|Добавить|Add
Прийняти|Принять|Accept
Відхилити|Отклонить|Decline
Запит надіслано|Запрос отправлен|Request sent
Написати|Написать|Message
У гру|В игру|Play
Приєднатися|Присоединиться|Join
Розблокувати|Разблокировать|Unblock
Заблокувати|Заблокировать|Block
Видалити з друзів|Удалить из друзей|Remove friend
Подарувати|Подарить|Gift
Виклик|Вызов|Challenge
Рівень #, онлайн|Уровень #, онлайн|Level #, online
Рівень #, не в мережі|Уровень #, не в сети|Level #, offline
Рівень #, перемог: #|Уровень #, побед: #|Level #, wins: #
Рівень #|Уровень #|Level #
Рівень #, ще # досвіду до наступного|Уровень #, ещё # опыта до следующего|Level #, # more XP to the next
# онлайн|# онлайн|# online
Збери команду|Собери команду|Build a team
Спільний чат, ціль на тиждень із нагородою і місце в рейтингу команд.|Общий чат, цель на неделю с наградой и место в рейтинге команд.|A shared chat, a weekly goal with a prize and a place in the ranking.
Створити команду|Создать команду|Create a team
Команди|Команды|Teams
Команд ще немає. Створи першу!|Команд ещё нет. Создай первую!|No teams yet. Create the first!
Нова команда|Новая команда|New team
Назва, до # символів|Название, до # символов|Name, up to # characters
Створити: # 🪙|Создать: # 🪙|Create: # 🪙
Загадка дня|Загадка дня|Riddle of the day
Будь першим|Будь первым|Be the first
Розгадано ✅|Разгадано ✅|Solved ✅
Пісочниця|Песочница|Sandbox
Піцерія|Пиццерия|Pizzeria
Альбом|Альбом|Album
# з # наліпок|# из # наклеек|# of # stickers
Турніри дня|Турниры дня|Cups of the day
Газета Nexus|Газета Nexus|Nexus News
Свіжий номер!|Свежий номер!|Fresh issue!
Номер # прочитано|Номер # прочитан|Issue # read
Сюжет: Ракета Макса|Сюжет: Ракета Макса|Story: Max's Rocket
Копати|Копать|Dig
Острови, човни, лопати і # скарбів у землі|Острова, лодки, лопаты и # сокровищ в земле|Islands, boats, shovels and # treasures in the ground
Спільний світ: гуляй, будуй, балакай|Общий мир: гуляй, строй, болтай|A shared world: walk, build, talk
Зараз у світі гравців: #|Сейчас в мире игроков: #|Players in the world now: #
Увійти у світ|Войти в мир|Enter the world
Відкриті ігри|Открытые игры|Open games
Ніхто не чекає на суперника. Створи гру, і її побачать усі.|Никто не ждёт соперника. Создай игру, и её увидят все.|Nobody is waiting. Create a game and everyone will see it.
Мій острів|Мой остров|My island
Будуй, вирощуй, рибаль і ходи в гості|Строй, выращивай, рыбачь и ходи в гости|Build, grow, fish and visit friends
Великі ігри|Большие игры|Big games
Швидкі ігри на двох|Быстрые игры на двоих|Quick games for two
Створити гру|Создать игру|Create game
Створити|Создать|Create
З ботом|С ботом|With a bot
Грати|Играть|Play
Повернутися|Вернуться|Return
Улюбленці й ліга|Питомцы и лига|Pets and league
#–# гравців|#–# игроков|#–# players
#–# гравці|#–# игрока|#–# players
#–# гравці, допоможе робот|#–# игрока, поможет робот|#–# players, a robot helps
# гравці або ліга|# игрока или лига|# players or the league
від # гравців|от # игроков|# players or more
Піцерія #D|Пиццерия #D|Pizzeria #D
Кухар, касир, кур’єр і постачальник. Кого бракує, замінить бот|Повар, кассир, курьер и снабженец. Кого не хватает, заменит бот|Cook, cashier, courier and supplier. Bots take the free roles
Гонки #D|Гонки #D|Racing #D
Чотири траси, дрифт, прискорення і хитрі предмети. Вільні місця займуть боти|Четыре трассы, дрифт, ускорение и хитрые предметы. Свободные места займут боты|Four tracks, drift, boosts and tricky items. Bots fill the free seats
Вечірка|Вечеринка|Party
П’ять мінігор по пів хвилини поспіль, щоразу інші. Хто набере більше?|Пять мини-игр по полминуты подряд, каждый раз другие. Кто наберёт больше?|Five half-minute games in a row, new ones every time. Who scores more?
Підземелля|Подземелье|Dungeon
Вісім кімнат, чотири класи, підсилення на вибір і дракон у кінці|Восемь комнат, четыре класса, усиления на выбор и дракон в конце|Eight rooms, four classes, upgrades to choose and a dragon at the end
Арена улюбленців|Арена питомцев|Pet arena
Покрокові бої # на #. Годуй улюбленця, і він сильнішатиме|Пошаговые бои # на #. Корми питомца, и он станет сильнее|Turn-based battles # on #. Feed your pet to make it stronger
Крокодил|Крокодил|Draw and guess
Один малює слово, решта вгадує. Чим швидше, тим більше очок|Один рисует слово, остальные угадывают. Чем быстрее, тем больше очков|One draws a word, the others guess. Faster means more points
Оборона кристала|Оборона кристалла|Crystal defence
Удень будуй стіни та вежі, вночі відбивайте монстрів. Усі разом, # ночей|Днём строй стены и башни, ночью отбивайте монстров. Все вместе, # ночей|Build walls and towers by day, fight monsters by night. Together, # nights
Поїзд без гальм|Поезд без тормозов|Train without brakes
Поїзд не зупиняється: рубайте ліс, робіть рейки й кладіть їх просто перед ним|Поезд не останавливается: рубите лес, делайте рельсы и кладите их прямо перед ним|The train never stops: chop trees, craft rails and lay them right in front of it
Хованки #D|Прятки #D|Hide and seek #D
Стань бочкою, кущем чи сніговиком і замри. Шукач уже йде! Вільні місця займуть боти|Стань бочкой, кустом или снеговиком и замри. Водящий уже идёт! Свободные места займут боты|Become a barrel, a bush or a snowman and freeze. The seeker is coming! Bots fill the free places
Пограбування музею|Ограбление музея|Museum heist
Хакер, акробатка й силач проти лазерів, камер і охорони. Кого бракує, замінить бот|Хакер, акробатка и силач против лазеров, камер и охраны. Кого не хватает, заменит бот|A hacker, an acrobat and a strongman against lasers, cameras and guards. Bots take the free roles
Сапер|Сапёр|Minesweeper
Один бачить бомбу, інший має інструкцію. Разом, наввипередки або проти бота|Один видит бомбу, у другого инструкция. Вместе, наперегонки или против бота|One sees the bomb, the other has the manual. Together, as a race or against a bot
Танкова дуель|Танковая дуэль|Tank duel
Кут, сила, вітер і вогонь! Земля розлітається від вибухів. Є боти трьох рівнів|Угол, сила, ветер и огонь! Земля разлетается от взрывов. Есть боты трёх уровней|Angle, power, wind and fire! Explosions tear the ground. Bots of three levels
Вежа|Башня|Tower
Стрибай платформами вгору, бо знизу підіймається лава. Хто забереться вище?|Прыгай по платформам вверх, снизу поднимается лава. Кто заберётся выше?|Jump up the platforms, lava is rising below. Who gets higher?
Хрестики-нулики|Крестики-нолики|Tic-tac-toe
Три в ряд на полі # на #|Три в ряд на поле # на #|Three in a row on a # by # board
Чотири в ряд|Четыре в ряд|Four in a row
Кидай фішки, збери четвірку|Бросай фишки, собери четвёрку|Drop the discs, line up four
Камінь, ножиці, папір|Камень, ножницы, бумага|Rock, paper, scissors
Хто перший виграє # раунди|Кто первый выиграет # раунда|First to win # rounds
Почати гру|Начать игру|Start the game
Чекаємо ще хоча б одного гравця|Ждём ещё хотя бы одного игрока|Waiting for at least one more player
Гравці: # з #|Игроки: # из #|Players: # of #
Ведучий|Ведущий|Host
Покликати друзів|Позвать друзей|Call friends
Покликати|Позвать|Call
Немає друзів онлайн. Гру видно всім у розділі «Ігри».|Нет друзей онлайн. Игру видят все в разделе «Игры».|No friends online. Everyone can see the game in “Games”.
Вийти|Выйти|Leave
← Вийти|← Выйти|← Leave
Зіграти ще|Сыграть ещё|Play again
До ігор|К играм|To games
Кинути виклик другові|Бросить вызов другу|Challenge a friend
Новий особистий рекорд!|Новый личный рекорд!|New personal best!
Перемога!|Победа!|Victory!
Поразка|Поражение|Defeat
Нічия|Ничья|Draw
Твій хід|Твой ход|Your turn
Хід суперника|Ход соперника|Opponent's turn
Реванш|Реванш|Rematch
Ще раз|Ещё раз|Again
+ Шортс|+ Шортс|+ Short
Новий шортс|Новый шортс|New short
Твій текст, до # символів|Твой текст, до # символов|Your text, up to # characters
Опублікувати|Опубликовать|Publish
Шортсів ще немає. Зніми перший: текст, емодзі та анімація.|Шортсов ещё нет. Сделай первый: текст, эмодзи и анимация.|No shorts yet. Make the first: text, emoji and animation.
Монети дають за ігри, будівництво і щоденний подарунок.|Монеты дают за игры, строительство и ежедневный подарок.|You get coins for games, building and the daily gift.
Звання|Звания|Titles
Капелюхи|Шляпы|Hats
Улюбленці|Питомцы|Pets
Колір ніка|Цвет ника|Nickname colour
Рамки аватара|Рамки аватара|Avatar frames
Колір повідомлень|Цвет сообщений|Message colour
Теми оформлення|Темы оформления|Themes
Машини для гонок|Машины для гонок|Racing cars
Блоки для пісочниці|Блоки для песочницы|Sandbox blocks
Одягнути|Надеть|Wear
Зняти|Снять|Take off
Обрано|Выбрано|Chosen
Будувати|Строить|Build
Новачок|Новичок|Newcomer
Балакун|Болтун|Chatterbox
Будівельник|Строитель|Builder
Стратег|Стратег|Strategist
Зірка чату|Звезда чата|Chat star
Легенда|Легенда|Legend
Володар Nexus|Владыка Nexus|Lord of Nexus
Кепка|Кепка|Cap
Бантик|Бантик|Bow
Академік|Академик|Graduate
Циліндр|Цилиндр|Top hat
Корона|Корона|Crown
Квітка|Цветок|Flower
Каска|Каска|Helmet
Діамант|Бриллиант|Diamond
Курча|Цыплёнок|Chick
Черепаха|Черепаха|Turtle
Сова|Сова|Owl
Динозавр|Динозавр|Dinosaur
Кіт|Кот|Cat
Пес|Пёс|Dog
Пінгвін|Пингвин|Penguin
Дракон|Дракон|Dragon
Океан|Океан|Ocean
Ліс|Лес|Forest
Вишня|Вишня|Cherry
Бурштин|Янтарь|Amber
Графіт|Графит|Graphite
Кав’ярня|Кофейня|Café
Нічний ліс|Ночной лес|Night forest
Вишневий сад|Вишнёвый сад|Cherry garden
Золота рамка|Золотая рамка|Gold frame
М’ятна рамка|Мятная рамка|Mint frame
Рожева рамка|Розовая рамка|Pink frame
Золотий нік|Золотой ник|Gold nickname
М’ятний нік|Мятный ник|Mint nickname
Рожевий нік|Розовый ник|Pink nickname
Веселковий нік|Радужный ник|Rainbow nickname
Блок золота|Блок золота|Gold block
Веселковий блок|Радужный блок|Rainbow block
Кристал|Кристалл|Crystal
Лава|Лава|Lava
Фонтан|Фонтан|Fountain
Блискавка|Молния|Lightning
Торнадо|Торнадо|Tornado
Космоліт|Космолёт|Spaceship
Піцамобіль|Пиццамобиль|Pizzamobile
Забрати щоденний подарунок: # 🪙|Забрать ежедневный подарок: # 🪙|Take the daily gift: # 🪙
Подарунок уже забрано. Приходь завтра.|Подарок уже забран. Приходи завтра.|Already taken. Come back tomorrow.
На тебе чекає щоденний подарунок|Тебя ждёт ежедневный подарок|Your daily gift is waiting
Щоденний подарунок!|Ежедневный подарок!|Daily gift!
Настрій дня|Настроение дня|Mood of the day
Настрій дня!|Настроение дня!|Mood of the day!
Настрій:|Настроение:|Mood:
Який у тебе настрій?|Какое у тебя настроение?|How are you feeling?
Кілька слів (необов’язково)|Пара слов (не обязательно)|A few words (optional)
Друзі бачитимуть його до кінця дня.|Друзья будут видеть его до конца дня.|Friends will see it until the end of the day.
Прибрати|Убрать|Remove
Налаштування|Настройки|Settings
Код відновлення|Код восстановления|Recovery code
Без нього забутий пароль не повернути.|Без него забытый пароль не вернуть.|Without it a forgotten password is lost.
Ігор|Игр|Games
Перемог|Побед|Wins
Блоків|Блоков|Blocks
Друзів|Друзей|Friends
Нагороди сезону|Награды сезона|Season prizes
Сходинка # з #. Днів до кінця: #|Ступень # из #. Дней до конца: #|Step # of #. Days left: #
Забрати нагороди: #|Забрать награды: #|Take prizes: #
Улюбленці (🍪 #)|Питомцы (🍪 #)|Pets (🍪 #)
Альбом (#/#)|Альбом (#/#)|Album (#/#)
Додати гру на екран телефона|Добавить игру на экран телефона|Add the game to your home screen
Завдання дня|Задания дня|Quests of the day
Завдання дня!|Задание дня!|Quest of the day!
Завдання дня виконано!|Задание дня выполнено!|Quest completed!
Забрати|Забрать|Take
Забрано|Забрано|Taken
Забрати # 🪙|Забрать # 🪙|Take # 🪙
# з #, приз # 🪙|# из #, приз # 🪙|# of #, prize # 🪙
Отримано ✅|Получено ✅|Done ✅
Досягнення|Достижения|Achievements
Про себе|О себе|About me
Кілька слів для інших гравців|Пара слов для других игроков|A few words for other players
Збережено|Сохранено|Saved
Герой|Герой|Hero
Колір|Цвет|Colour
Мої речі|Мои вещи|My things
Вийти з акаунта|Выйти из аккаунта|Log out
Захист бази|Защита базы|Database protection
Очистити пісочницю|Очистить песочницу|Clear the sandbox
Мова|Язык|Language
Розмір тексту|Размер текста|Text size
Звичайний|Обычный|Normal
Більший|Больше|Larger
Великий|Крупный|Large
Звук|Звук|Sound
Тихі години|Тихие часы|Quiet hours
Без звуку й сповіщень у цей час|Без звука и уведомлений в это время|No sounds or notices at this time
Від|От|From
до|до|to
Легка графіка|Лёгкая графика|Light graphics
Для слабких телефонів: без тіней, менша чіткість у #D|Для слабых телефонов: без теней, меньше чёткость в #D|For slow phones: no shadows, lower detail in #D
Менше анімацій|Меньше анимаций|Fewer animations
Показувати «прочитано»|Показывать «прочитано»|Show “read”
Друзі бачать, що ти прочитав повідомлення|Друзья видят, что сообщение прочитано|Friends see that you have read a message
Показувати «пише…»|Показывать «печатает…»|Show “typing…”
Акаунт|Аккаунт|Account
Створити код відновлення|Создать код восстановления|Create a recovery code
Новий код відновлення|Новый код восстановления|New recovery code
Сюжет, загадки й частина підказок в іграх лишаються українською.|Сюжет, загадки и часть подсказок в играх остаются на украинском.|The story, the riddles and some hints in games stay in Ukrainian.
Якщо забудеш пароль, увійди з цим кодом замість пароля. Код покажемо один раз: запиши його на папері або збережи скріншот.|Если забудешь пароль, войди с этим кодом вместо пароля. Код покажем один раз: запиши его на бумаге или сохрани скриншот.|If you forget your password, log in with this code instead. We show it once: write it down or save a screenshot.
Нікому його не показуй: хто має код, той має твій акаунт.|Никому его не показывай: у кого код, у того твой аккаунт.|Never show it to anyone: whoever has the code has your account.
Старий код перестане працювати.|Старый код перестанет работать.|The old code will stop working.
Показати код|Показать код|Show the code
Твій код|Твой код|Your code
Скопіювати|Скопировать|Copy
Скопійовано ✅|Скопировано ✅|Copied ✅
На екрані входу введи свій нік, а цей код встав у поле пароля.|На экране входа введи свой ник, а этот код вставь в поле пароля.|On the login screen enter your nickname and paste this code as the password.
Я записав|Я записал|I wrote it down
Рекорди тижня|Рекорды недели|Records of the week
Фото тижня|Фото недели|Photo of the week
Із-під лопати|Из-под лопаты|Fresh from the ground
Найшвидший розум|Самый быстрый ум|The quickest mind
Шортс тижня|Шортс недели|Short of the week
Новенькі|Новенькие|Newcomers
Прогноз|Прогноз|Forecast
Гороскоп|Гороскоп|Horoscope
Жарт номера|Шутка номера|Joke of the issue
Оголошення|Объявления|Ads
Тут може бути твоє оголошення.|Здесь может быть твоё объявление.|Your ad could be here.
Подати оголошення: # 🪙|Подать объявление: # 🪙|Place an ad: # 🪙
Твоє оголошення|Твоё объявление|Your ad
Його бачитимуть усі # днів. Не пиши телефон, адресу чи прізвище.|Его будут видеть все # дней. Не пиши телефон, адрес или фамилию.|Everyone sees it for # days. Do not write a phone number, address or surname.
Прочитано: +# 🪙|Прочитано: +# 🪙|Read: +# 🪙
Свіжий номер прочитано!|Свежий номер прочитан!|Fresh issue read!
прибрати|убрать|remove
Запитай у Некса|Спроси у Некса|Ask Nex
Запитати|Спросить|Ask
Як швидко заробити монети?|Как быстро заработать монеты?|How do I earn coins fast?
Що збудувати у пісочниці?|Что построить в песочнице?|What should I build?
Розкажи жарт|Расскажи шутку|Tell me a joke
Дай ідею для шортса|Дай идею для шортса|Give me an idea for a short
Як додати друга?|Как добавить друга?|How do I add a friend?
Рівень|Уровень|Level
Перемоги|Победы|Wins
Блоки|Блоки|Blocks
Сезон|Сезон|Season
Кубки|Кубки|Cups
Гонки|Гонки|Racing
Ліга|Лига|League
Оборона|Оборона|Defence
Поїзд|Поезд|Train
Музей|Музей|Museum
Тут поки порожньо. Стань першим!|Здесь пока пусто. Стань первым!|Empty so far. Be the first!
Фінішуй у # гонках|Финишируй в # гонках|Finish # races
Піднімись на «Вежу» # рази|Поднимись на «Башню» # раза|Climb the Tower # times
Зіграй у «Танкову дуель»|Сыграй в «Танковую дуэль»|Play the Tank duel
Знешкоджуй бомбу в «Сапері»|Обезвреживай бомбу в «Сапёре»|Play Bomb squad
Обчисти # зали музею|Обчисти # зала музея|Clear # museum halls
Зіграй у «Хованки»|Сыграй в «Прятки»|Play Hide and seek
Доїдь до станції в «Поїзді без гальм» або зіграй у нього|Сыграй в «Поезд без тормозов»|Play Train without brakes
Викопай # речей у Dig|Выкопай # вещей в Dig|Dig up # things in Dig
Візьми участь у турнірі дня|Прими участие в турнире дня|Take part in a cup of the day
Напиши # повідомлень|Напиши # сообщений|Write # messages
Зіграй # гри|Сыграй # игры|Play # games
Виграй у швидкій грі|Выиграй в быстрой игре|Win a quick game
Виконай # замовлення в піцерії|Выполни # заказа в пиццерии|Serve # pizzeria orders
Пройди # кімнати підземелля|Пройди # комнаты подземелья|Clear # dungeon rooms
Виграй # бої улюбленців|Выиграй # боя питомцев|Win # pet battles
Візьми участь у події пісочниці|Прими участие в событии песочницы|Join a sandbox event
Надішли фото з гри|Отправь фото из игры|Send a game photo
Зіграй на вечірці|Сыграй на вечеринке|Play a party
Збери # врожаї на острові|Собери # урожая на острове|Harvest # crops on the island
Злови # рибин|Поймай # рыб|Catch # fish
Полий рослину на чужому острові|Полей растение на чужом острове|Water a plant on a friend's island
Постав або прибери # блоків|Поставь или убери # блоков|Place or remove # blocks
Вгадай # слова в «Крокодилі»|Угадай # слова в «Крокодиле»|Guess # words in Draw and guess
Витримай # ночі в «Обороні кристала»|Продержись # ночи в «Обороне кристалла»|Survive # nights of Crystal defence
Постав # вподобайки шортсам|Поставь # лайка шортсам|Like # shorts
Подаруй другові монети|Подари другу монеты|Gift coins to a friend
Відкрити|Открыть|Open
Готуйся|Готовься|Get ready
Завмерти|Замереть|Freeze
Рухатися|Двигаться|Move
Ловлю!|Ловлю!|Got you!
Шукач|Водящий|Seeker
Ховайся! 📦|Прячься! 📦|Hide! 📦
Ти шукаєш 🔍|Ты водишь 🔍|You seek 🔍
Шукай!|Ищи!|Seek!
Завмри!|Замри!|Freeze!
Не підглядай! #|Не подглядывай! #|No peeking! #
Знайшли!|Нашли!|Found!
Бочка|Бочка|Barrel
Ящик|Ящик|Crate
Кущ|Куст|Bush
Гарбуз|Тыква|Pumpkin
Сіно|Сено|Hay
Конус|Конус|Cone
Камінь|Камень|Stone
Сніговик|Снеговик|Snowman
Скринька|Ящик для писем|Mailbox
Лавка|Лавка|Bench
Скриня|Сундук|Chest
Руки вільні|Руки свободны|Empty hands
Кинути|Бросить|Drop
Сам вирішує|Сам решает|Decides itself
Дерево|Дерево|Wood
Дерево #/#|Дерево #/#|Wood #/#
Камінь #/#|Камень #/#|Stone #/#
Рейки #/#|Рельсы #/#|Rails #/#
Вода|Вода|Water
У вагон|В вагон|Into the wagon
Вагон повний|Вагон полон|Wagon is full
Взяти рейки (#)|Взять рельсы (#)|Take rails (#)
Класти рейку|Класть рельс|Lay a rail
Повернути рейки|Вернуть рельсы|Put rails back
Міст|Мост|Bridge
Набрати води|Набрать воды|Get water
Охолодити двигун|Охладить двигатель|Cool the engine
Поїзд рушить за # с|Поезд тронется через # с|The train starts in # s
Рейки закінчуються!|Рельсы заканчиваются!|Running out of rails!
Двигун горить! Принеси воду 💧|Двигатель горит! Принеси воду 💧|The engine is on fire! Bring water 💧
Біжи просто на дерево: герой рубає сам 🪓|Беги прямо на дерево: герой рубит сам 🪓|Run right into a tree: the hero chops by himself 🪓
Потрібен камінь 🪨: біжи просто на нього|Нужен камень 🪨: беги прямо на него|You need stone 🪨: run right into it
Ще! Або неси у вагон 📦|Ещё! Или неси в вагон 📦|More! Or take it to the wagon 📦
Руки повні. Неси у вагон 📦|Руки полные. Неси в вагон 📦|Hands full. Take it to the wagon 📦
Візьми рейки з фіолетового вагона|Возьми рельсы из фиолетового вагона|Take rails from the purple wagon
Стань біля останньої рейки й клади далі|Встань у последнего рельса и клади дальше|Stand by the last rail and lay the next
Двигун гріється: набери води в річці|Двигатель греется: набери воды в реке|The engine is hot: get water from the river
Неси воду до паровоза|Неси воду к паровозу|Take the water to the engine
Станція #|Станция #|Station #
Поїхали!|Поехали!|Go!
Проїхали # м|Проехали # м|Travelled # m
Стрибай!|Прыгай!|Jump!
Вогонь!|Огонь!|Fire!
Кут|Угол|Angle
Сила|Сила|Power
До бою!|В бой!|Fight!
Гравці|Игроки|Players
Боти|Боты|Bots
Сила ботів|Сила ботов|Bot strength
Танкіст|Танкист|Gunner
Ас|Ас|Ace
Починаємо!|Начинаем!|Start!
Хакер|Хакер|Hacker
Спритник|Ловкач|Acrobat
Силач|Силач|Strongman
Почати!|Начать!|Start!
Складність|Сложность|Difficulty
Разом|Вместе|Together
Дуель|Дуэль|Duel
Проти бота|Против бота|Against a bot
З ботом-інструктором|С ботом-инструктором|With a robot expert
Бомба|Бомба|Bomb
Інструкція|Инструкция|Manual
Дроти|Провода|Wires
Символи|Символы|Symbols
Кнопка|Кнопка|Button
Пам’ять|Память|Memory
Сейф|Сейф|Safe
Знешкоджено!|Обезврежено!|Defused!
Метеоритний дощ|Метеоритный дождь|Meteor shower
Велетень Бум|Великан Бум|Giant Boom
Подарунки з неба|Подарки с неба|Gifts from the sky
Полювання за скарбом|Охота за сокровищем|Treasure hunt
Мандрівний торговець|Странствующий торговец|Travelling trader
Година пік|Час пик|Rush hour
Ресторанний критик|Ресторанный критик|Food critic
Нічна зміна|Ночная смена|Night shift
Печі зламалися|Печи сломались|Broken ovens
Вечірка в Макса|Вечеринка у Макса|Party at Max's
НЛО над містом|НЛО над городом|UFO over the city
Тобі дзвонять…|Тебе звонят…|Someone is calling…
Сапер: бомба|Сапёр: бомба|Bomb squad
Сапер на двох|Сапёр на двоих|Minesweeper for two
Класичний сапер: поле від #×# до #×#. Сам або вдвох на одному полі, без черги|Классический сапёр: поле от #×# до #×#. Один или вдвоём на одном поле, без очереди|Classic minesweeper, from #×# to #×#. Alone or together on one field, no turns
# на #|# на #|# by #
Любитель|Любитель|Intermediate
Професіонал|Профессионал|Expert
Своє поле|Своё поле|Custom
до #×#|до #×#|up to #×#
Менше мін|Меньше мин|Fewer mines
Звичайно|Обычно|Normal
Більше мін|Больше мин|More mines
Ширина|Ширина|Width
Висота|Высота|Height
Мін, %|Мин, %|Mines, %
мін: #|мин: #|mines: #
#×#, мін: #|#×#, мин: #|#×#, mines: #
❤️ Одне життя|❤️ Одна жизнь|❤️ One life
❤️❤️❤️ Три життя|❤️❤️❤️ Три жизни|❤️❤️❤️ Three lives
Поле # на #, мін: #|Поле # на #, мин: #|Field # by #, mines: #
Поле # на #, мін: #. Твій рекорд: #:#|Поле # на #, мин: #. Твой рекорд: #:#|Field # by #, mines: #. Your best: #:#
Ліва кнопка відкриває, права ставить прапорець. Подвійний клік на цифрі відкриває клітинки навколо, якщо прапорців досить.|Левая кнопка открывает, правая ставит флажок. Двойной клик по цифре открывает клетки вокруг, если флажков достаточно.|Left button opens, right button puts a flag. Double-click a number to open the cells around it once the flags match.
Торкнися, щоб відкрити. Тримай палець, щоб поставити прапорець. Торкнися цифри, щоб відкрити клітинки навколо, якщо прапорців досить.|Коснись, чтобы открыть. Держи палец, чтобы поставить флажок. Коснись цифры, чтобы открыть клетки вокруг, если флажков достаточно.|Tap to open. Hold to put a flag. Tap a number to open the cells around it once the flags match.
Поле спільне, черги немає: відкривайте клітинки коли завгодно.|Поле общее, очереди нет: открывайте клетки когда угодно.|One field, no turns: both of you open cells whenever you like.
Можна грати самому. Друг може приєднатися будь-коли.|Можно играть одному. Друг может присоединиться в любой момент.|You can play alone. A friend can join at any moment.
📨 Покликати друга|📨 Позвать друга|📨 Call a friend
Покликати друга|Позвать друга|Call a friend
⛏️ Копати|⛏️ Открыть|⛏️ Open
🚩 Прапорець|🚩 Флажок|🚩 Flag
Почати спочатку?|Начать сначала?|Start over?
Це поле зникне для всіх гравців.|Это поле исчезнет для всех игроков.|This field will be gone for all players.
Нове поле|Новое поле|New field
Змінити розмір|Изменить размер|Change size
Грати далі|Играть дальше|Keep playing
Інше поле|Другое поле|Another field
😎 Розміновано!|😎 Разминировано!|😎 Cleared!
💥 Бабах!|💥 Бабах!|💥 Boom!
Час: #:#|Время: #:#|Time: #:#
Час: #:#. Рекорд: #:#|Время: #:#. Рекорд: #:#|Time: #:#. Best: #:#
Час: #:#. Твій перший рекорд!|Время: #:#. Твой первый рекорд!|Time: #:#. Your first record!
Час: #:#. Новий рекорд! Було #:#|Время: #:#. Новый рекорд! Было #:#|Time: #:#. New record! It was #:#
Час: #:#. Відкрито #%|Время: #:#. Открыто #%|Time: #:#. Opened #%
Міна! Лишилося життів: #|Мина! Осталось жизней: #|A mine! Lives left: #
Поле розміновано!|Поле разминировано!|Field cleared!
Поле не здалося.|Поле не сдалось.|The field held out.
Зменшити|Уменьшить|Zoom out
Збільшити|Увеличить|Zoom in`;
  let D = null, ix = 0; const RX = [[/^Приватно для (.+)$/, 'Лично для $1', 'Private to $1'], [/^(.+) пише…$/, '$1 печатает…', '$1 is typing…'], [/^(.+) пишуть…$/, '$1 печатают…', '$1 are typing…'], [/^Привіт, (.+)! Я Некс.*$/, 'Привет, $1! Я Некс, бот-помощник игры. Лучше всего понимаю вопросы на украинском.', 'Hi, $1! I am Nex, the helper bot. I understand questions in Ukrainian best.'], [/^(.+) тепер твій друг$/, '$1 теперь твой друг', '$1 is now your friend'], [/^(.+) хоче дружити$/, '$1 хочет дружить', '$1 wants to be friends'], [/^(.+) підриває міну\. Лишилося життів: (\d+)$/, '$1 подрывает мину. Осталось жизней: $2', '$1 hits a mine. Lives left: $2'], [/^(.+), вірних прапорців (\d+)(.*)$/, '$1, верных флажков $2$3', '$1, right flags $2$3'], [/^Покликати (.+)$/, 'Позвать $1', 'Invite $1'], [/^Рівень (\d+), (?!ще|перемог)(.+)$/, 'Уровень $1, $2', 'Level $1, $2'], [/^Куплено: (.+)$/, 'Куплено: $1', 'Bought: $1'], [/^Подарунок для (.+)$/, 'Подарок для $1', 'A gift for $1']];
  const EMO = /^((?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|[\u200d\ufe0f⭐⚔⏱])+ )(.+)$/u;
  function part(s, deep) { const nums = [], k = s.replace(/\d+/g, n => (nums.push(n), '#')), v = D.get(k); if (v) { let i = 0; return v[ix].replace(/#/g, () => nums[i++] ?? ''); } if (deep > 3) return null; let m = EMO.exec(s); if (m) { const r = part(m[2], deep + 1); return r && m[1] + r; } m = /^(.+) (\+\d+ 🪙)$/.exec(s); if (m) { const r = part(m[1], deep + 1); return r && `${r} ${m[2]}`; } m = /^(.+) \(([^()]+)\)$/.exec(s); if (m) { const a = part(m[1], deep + 1), b = part(m[2], deep + 1) ?? (/[а-яіїє]/i.test(m[2]) ? null : m[2]); if (a) return `${a} (${b ?? m[2]})`; } m = /^(.+) за (\d+) хв$/.exec(s) || /^(.+), ще (\d+) хв$/.exec(s); if (m) { const a = part(m[1], deep + 1) || m[1]; return s.includes(', ще') ? `${a}, ${ix ? m[2] + ' min left' : 'ещё ' + m[2] + ' мин'}` : ix ? `${a} in ${m[2]} min` : `${a} через ${m[2]} мин`; } m = /^(.*)ще (\d+) год (\d+) хв$/.exec(s); if (m) return m[1] + (ix ? `${m[2]} h ${m[3]} min left` : `ещё ${m[2]} ч ${m[3]} мин`); for (const [r, ru, en] of RX) if (r.test(s)) return s.replace(r, ix ? en : ru); return null; }
  const memo = new Map(); function tr(s) { if (!D || !/[а-яіїєґ]/i.test(s)) return s; if (memo.has(s)) return memo.get(s); const t = s.trim(), r = t && part(t, 0), v = r ? s.replace(t, () => r) : s; if (memo.size > 3000) memo.clear(); memo.set(s, v); return v; }
  const text = n => { const p = n.parentElement; if (!p || p.closest('.raw,script,style,textarea')) return; const v = tr(n.data); if (v !== n.data) n.data = v; }, attr = e => { for (const a of ['placeholder', 'aria-label', 'title']) { const v = e.getAttribute?.(a); if (v) { const q = tr(v); if (q !== v) e.setAttribute(a, q); } } }, walk = e => { if (e.nodeType === 3) return text(e); if (e.nodeType !== 1 || e.classList.contains('raw')) return; attr(e); for (const q of e.querySelectorAll('[placeholder],[aria-label],[title]')) attr(q); const w = document.createTreeWalker(e, 4); while (w.nextNode()) text(w.currentNode); };
  function start(l) { ix = { ru: 0, en: 1 }[l]; if (ix === undefined || D) return; D = new Map(LIST.split('\n').map(x => { const [u, r, e] = x.split('|'); return [u, [r, e]]; })); walk(document.body); new MutationObserver(ms => { for (const m of ms) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attr(m.target); }).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] }); }
  return { start, tr, LIST };
})();
if (typeof module !== 'undefined') module.exports = Lang;
