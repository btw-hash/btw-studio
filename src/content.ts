export type Lang = 'en' | 'uk';
export const LANGS: Lang[] = ['en', 'uk'];

export interface CaseStudy {
  plain: string;
  steps: [string, string][];
  flow: { label: string; note: string; or?: { label: string; note: string } }[];
  flowNote?: string;
  decisions: [string, string][];
}

export interface ProjectText {
  name: string;
  title: [string, string];
  line: string;
  stage: string;
  problem: string;
  built: string;
  proof: [string, string][];
  proofNote?: string;
  /** figure and caption for the big numbers; the first three lines of the proof when empty */
  numbers?: [string, string][];
  /** the first words under the screen: the trouble and what the work does about it */
  lead?: string;
  /** who it is good for, and what exactly opens behind the button */
  who?: string;
  state?: string;
  facts: [string, string][];
  study?: CaseStudy;
}

export interface Project {
  slug: string;
  kind: 'live' | 'code' | 'private';
  demo?: string;
  /** the words on the button that opens the demo; "Try it" when empty */
  action?: Record<Lang, string>;
  repo?: string;
  video: boolean;
  poster?: string;
  onStage: boolean;
  /** the big numbers are the result of checks, not the size of the work */
  checked?: boolean;
  /** the recording on the project page, without the extension; {lang} when there is one per language */
  film: string;
  /** the name in "Next" links */
  short: Record<Lang, string>;
  text: Record<Lang, ProjectText>;
}

/** The film about the watch, a page of its own in public/. Its address is out in the world and stays; a changed picture in it gets a new file name. */
export const WATCH_FILM = '/film/aureval-3/';

export const projects: Project[] = [
  {
    slug: 'aureval',
    film: '/v/watch-slow',
    short: { en: 'A film about a watch', uk: 'Фільм про годинник' },
    kind: 'live',
    demo: WATCH_FILM,
    video: true,
    poster: 'aureval.webp',
    onStage: true,
    text: {
      en: {
        name: 'aureval',
        title: ['A film about a watch', 'made of 90 parts.'],
        lead: 'An expensive object is hard to show on a page: photographs stand still, and an ordinary 3D model looks like a toy. Here you take it apart and build it again yourself, and it looks like a photograph.',
        who: 'Product launches, presentations, campaign pages',
        state: 'A studio concept, the brand is fictional',
        line: 'A film you scroll: the Aureval watch comes apart into 90 parts, is built again and shows your own time. The brand is fictional, a studio concept.',
        stage: '',
        problem:
          'An expensive object is hard to show on a page: photographs stand still, and an ordinary 3D model looks like a toy.',
        built:
          'A film driven by scrolling. Every part of the watch is separate, the light and materials are those of a photograph, and the hands follow the viewer’s time.',
        proof: [
          ['Parts, each one moves on its own', '90'],
          ['Chapters from the main plate to the case', '16'],
          ['Frames in photographic light for each screen shape', '292'],
        ],
        numbers: [
          ['90', 'Parts, each one moves on its own'],
          ['16', 'Chapters from the base of the movement to the case'],
          ['292', 'Frames for each screen shape, lit like a photograph'],
        ],
        facts: [
          ['Built with', 'Three.js, Blender'],
          ['Runs in', 'The browser, no app'],
          ['Good fit for', 'Product launches, presentations, campaign pages'],
        ],
        study: {
          plain:
            'A film driven by scrolling. Every part of the watch is separate, the light and materials are those of a photograph, and the hands follow the viewer’s time.',
          steps: [
            ['Open it', 'The watch shows your own time at once. Turn on the sound and it ticks.'],
            [
              'Scroll',
              'It comes apart, then is built again: the movement, the dial, the hands, the case.',
            ],
            [
              'Pick a strap',
              'It ends on three straps and a sample order. The brand is fictional, nothing is for sale.',
            ],
          ],
          flow: [
            { label: 'Model', note: '90 parts' },
            { label: 'Frames', note: 'Rendered in Blender' },
            { label: 'Browser', note: 'Movement, hands and sound' },
          ],
          decisions: [
            [
              'Light of a photograph',
              'The frames are rendered in advance, and the browser lays them on the moving parts. So metal and leather look real at any scrolling speed.',
            ],
            [
              'The hands are live',
              'They are not in the rendered frames: the browser draws them by the viewer’s own clock.',
            ],
            [
              'It loads in pieces',
              'About a megabyte and a half is enough to start. The rest arrives as you scroll.',
            ],
          ],
        },
      },
      uk: {
        name: 'aureval',
        title: ['Фільм про годинник', 'з 90 деталей.'],
        lead: 'Дорогу річ складно показати на сторінці: фотографії стоять на місці, а звичайна 3D-модель схожа на іграшку. Тут річ можна розібрати й зібрати самому, а вигляд у неї як на фотографії.',
        who: 'Запуск товару, презентація, рекламна сторінка',
        state: 'Концепт студії, марка вигадана',
        line: 'Фільм, який гортають: годинник Aureval розбирається на 90 деталей, збирається знову й показує ваш час. Марка вигадана, це концепт студії.',
        stage: '',
        problem:
          'Дорогу річ складно показати на сторінці: фотографії стоять на місці, а звичайна 3D-модель схожа на іграшку.',
        built:
          'Фільм, яким керує прокрутка. Кожна деталь годинника окрема, світло й матеріали як на фотографії, а стрілки йдуть за часом глядача.',
        proof: [
          ['Деталі, і кожна рухається окремо', '90'],
          ['Розділів від головної платини до корпуса', '16'],
          ['Кадрів зі світлом фотографії для кожної форми екрана', '292'],
        ],
        numbers: [
          ['90', 'Деталей, і кожна рухається окремо'],
          ['16', 'Розділів від основи механізму до корпуса'],
          ['292', 'Кадри для кожної форми екрана, світло як на фотографії'],
        ],
        facts: [
          ['Стек', 'Three.js, Blender'],
          ['Де працює', 'У браузері, без застосунку'],
          ['Підходить для', 'Запуску товару, презентацій, рекламних сторінок'],
        ],
        study: {
          plain:
            'Фільм, яким керує прокрутка. Кожна деталь годинника окрема, світло й матеріали як на фотографії, а стрілки йдуть за часом глядача.',
          steps: [
            ['Відкрийте', 'Годинник одразу показує ваш час. Увімкніть звук, і він цокає.'],
            [
              'Гортайте',
              'Він розбирається на деталі, а тоді збирається знову: механізм, циферблат, стрілки, корпус.',
            ],
            [
              'Виберіть ремінець',
              'Наприкінці три ремінці й приклад замовлення. Марка вигадана, нічого не продається.',
            ],
          ],
          flow: [
            { label: 'Модель', note: '90 деталей' },
            { label: 'Кадри', note: 'Прораховані в Blender' },
            { label: 'Браузер', note: 'Рух, стрілки й звук' },
          ],
          decisions: [
            [
              'Світло як на фотографії',
              'Кадри прораховано заздалегідь, а браузер накладає їх на рухомі деталі. Тому метал і шкіра виглядають справжніми, хоч як швидко гортати.',
            ],
            [
              'Стрілки живі',
              'Їх немає на прорахованих кадрах: браузер малює їх за годинником глядача.',
            ],
            [
              'Вантажиться частинами',
              'Щоб почати, досить близько півтора мегабайта. Решта приходить, коли гортаєте далі.',
            ],
          ],
        },
      },
    },
  },
  {
    slug: 'lineblade',
    film: '/v/lineblade',
    short: {
      en: 'A game about one cut',
      uk: 'Гра про один розріз',
    },
    kind: 'live',
    demo: 'https://lineblade.btwstudio.dev',
    action: { en: 'Play', uk: 'Грати' },
    video: true,
    poster: 'lineblade.webp',
    onStage: true,
    text: {
      en: {
        name: 'lineblade',
        title: ['LineBlade,', 'a game about one cut.'],
        lead: 'Browser games often hold you for a minute. We made one that is good to look at and gives you something to think about. It opens from a link, with nothing to install.',
        who: 'A game or an interactive page, 3D in the browser',
        state: 'Our own game, version 1.0',
        line: 'A browser game of our own: draw a line, the blade cuts the stone exactly there, and the rest is up to gravity. Eight worlds, each with its own boss.',
        stage: '',
        problem:
          'Games in the browser often look like a pastime for a minute. We wanted one that is a pleasure to look at and has something to think about.',
        built:
          'Our own game: eight worlds drawn in 3D, towers that are cut along any line and fall by the laws of physics, and bosses that are puzzles.',
        proof: [
          ['Worlds, each with its own stone, light and law', '8'],
          ['Bosses, each one is a puzzle of its own', '8'],
          ['Where it runs', 'in the browser'],
        ],
        numbers: [
          ['8', 'Worlds, each with its own look and rules'],
          ['96', 'Levels, and a boss at the end of every world'],
          ['In the browser', 'Nothing to install'],
        ],
        facts: [
          ['Built with', 'TypeScript, Three.js, Blender'],
          ['Runs in', 'The browser, on a computer and a phone'],
          ['State', 'Version 1.0 is out'],
        ],
        study: {
          plain:
            'Draw a line, the blade cuts the stone exactly there, and the rest is up to gravity.',
          steps: [
            [
              'Draw a line',
              'The blade cuts exactly where your finger went, not along a seam made in advance.',
            ],
            [
              'Bring the tower down',
              'The pieces fall by the laws of physics. The figures standing nearby have to stay whole.',
            ],
            [
              'Beat the boss',
              'At the end of every world stands a giant. Strength is no help there, first find where to cut.',
            ],
          ],
          flow: [
            {
              label: 'Worlds',
              note: 'Modelled in Blender',
            },
            {
              label: 'Cut',
              note: 'Any line, any place',
            },
            {
              label: 'Physics',
              note: 'Pieces fall by themselves',
            },
          ],
          decisions: [
            [
              'A real cut',
              'The stone is divided along the line that the player drew, so no two falls are the same.',
            ],
            [
              'A boss is a puzzle',
              'Each one has its own rule and a small number of strokes: you look, you think and only then you cut.',
            ],
            [
              'Every world has its own law',
              'On ice everything slides, in the forest what you cut floats, over the storm what falls off is gone.',
            ],
          ],
        },
      },
      uk: {
        name: 'lineblade',
        title: ['LineBlade,', 'гра про один розріз.'],
        lead: 'Ігри в браузері часто цікаві хіба на хвилину. Ми зробили таку, на яку приємно дивитись і в якій є над чим подумати. Вона відкривається за посиланням, без встановлення.',
        who: 'Гра або інтерактив на сайті, 3D у браузері',
        state: 'Власна гра студії, версія 1.0',
        line: 'Наша власна гра в браузері: проводите лінію, клинок розрізає камінь саме там, а решту робить тяжіння. Вісім світів, у кожному свій бос.',
        stage: '',
        problem:
          'Ігри в браузері часто схожі на забавку на хвилину. Ми хотіли таку, на яку приємно дивитись і в якій є над чим подумати.',
        built:
          'Наша власна гра: вісім світів у 3D, вежі, які ріжуться по будь-якій лінії й падають за законами фізики, і боси-головоломки.',
        proof: [
          ['Світів, у кожному свій камінь, світло й закон', '8'],
          ['Босів, і кожен окрема головоломка', '8'],
          ['Де працює', 'у браузері'],
        ],
        numbers: [
          ['8', 'Світів, у кожного свій вигляд і свої правила'],
          ['96', 'Рівнів, а наприкінці кожного світу бос'],
          ['У браузері', 'Нічого не треба встановлювати'],
        ],
        facts: [
          ['Стек', 'TypeScript, Three.js, Blender'],
          ['Де працює', 'У браузері на комп’ютері й телефоні'],
          ['Стан', 'Вийшла версія 1.0'],
        ],
        study: {
          plain: 'Проводите лінію, клинок розрізає камінь саме там, а решту робить тяжіння.',
          steps: [
            [
              'Проведіть лінію',
              'Клинок розрізає саме там, де пройшов палець, а не по готовому шву.',
            ],
            [
              'Заваліть вежу',
              'Уламки падають за законами фізики. Фігурки поруч мають лишитися цілими.',
            ],
            [
              'Здолайте боса',
              'Наприкінці кожного світу стоїть велетень. Сила не допоможе, спершу знайдіть, де різати.',
            ],
          ],
          flow: [
            {
              label: 'Світи',
              note: 'Змодельовані в Blender',
            },
            {
              label: 'Розріз',
              note: 'Будь-яка лінія, будь-де',
            },
            {
              label: 'Фізика',
              note: 'Уламки падають самі',
            },
          ],
          decisions: [
            [
              'Справжній розріз',
              'Камінь ділиться по лінії, яку провів гравець, тому двох однакових падінь не буває.',
            ],
            [
              'Бос як головоломка',
              'У кожного своє правило й мало ударів: дивишся, думаєш і лише тоді ріжеш.',
            ],
            [
              'У кожного світу свій закон',
              'На льоду все ковзає, у лісі відрізане злітає, а над грозою те, що впало зі скелі, зникає.',
            ],
          ],
        },
      },
    },
  },
  {
    slug: 'agent-dashboard',
    film: '/v/office',
    short: { en: 'AI agents’ office', uk: 'Офіс ШІ-агентів' },
    kind: 'live',
    demo: 'https://office.btwstudio.dev',
    repo: 'https://github.com/btw-hash/agent-dashboard',
    video: true,
    poster: 'agent-dashboard.webp',
    onStage: true,
    text: {
      en: {
        name: 'agent-dashboard',
        title: ['A live office', 'for your AI agents.'],
        lead: 'When several AI agents run at once, a wall of logs does not tell you who is busy and who stopped an hour ago. Here every agent has a desk in an office, and one look is enough.',
        who: 'Teams that run several AI agents at once',
        state: 'A live demo, the code is open',
        line: 'A real-time office for running AI coding agents: who is working, on what, and who has been idle too long.',
        stage:
          'A real-time office for running AI agents: who is working, on what, and who is stuck.',
        problem:
          'Several agents run in parallel terminals. A wall of logs does not tell you at a glance which one is busy and which one stopped an hour ago.',
        built:
          'The server watches the session logs and pushes changes to the browser, where each session is a person in a pixel office: at a desk while it works, off to the break rooms when it is idle. Click a person to see what the agent is doing. Any other bot joins with one HTTP request.',
        proof: [
          ['Updates', 'pushed live over WebSocket'],
          ['Leaves your machine', 'no project names, paths or message text'],
          ['Source', 'open'],
        ],
        numbers: [
          ['0', 'Changes to the agents: the office only reads the logs they already write'],
          ['0', 'Project names, file paths or texts in the browser'],
          ['Live', 'Changes show at once, no page to refresh'],
        ],
        facts: [
          ['Built with', 'Node.js, Canvas 2D, WebSocket'],
          ['Runs as', 'A local server next to your agents'],
          ['Good fit for', 'Teams running several coding agents at once'],
        ],
        study: {
          plain:
            'When several AI coding agents run at once, it is hard to tell who is busy. Here each agent is a small character in a pixel office: at a desk while it works, wandering off when it is idle. One look tells you who stopped.',
          steps: [
            [
              'See who is working',
              'Whoever is at a desk is busy. Whoever walked off to the break rooms is idle.',
            ],
            [
              'Click a character',
              'A card shows what the agent is doing right now: reading a file, running a command, thinking.',
            ],
            [
              'Connect your own',
              'The office starts next to your agents and finds their sessions by itself. Other bots can be added too.',
            ],
          ],
          flow: [
            { label: 'Session logs', note: 'Files the coding agents already write' },
            { label: 'Watcher', note: 'Reads new lines as they appear' },
            { label: 'Server', note: 'Node.js, keeps the state of each agent' },
            { label: 'Live channel', note: 'WebSocket' },
            { label: 'Office', note: 'Canvas 2D in the browser' },
          ],
          decisions: [
            [
              'Read the logs, change nothing',
              'The agents are not modified or wrapped. The dashboard only reads files they already write.',
            ],
            [
              'Nothing private leaves the server',
              'The browser receives anonymous people with a state and a kind of action. Project names, file paths and message text stay on the machine.',
            ],
            [
              'A scene instead of a table',
              'Busy and idle are visible from across the room, which a list of statuses is not.',
            ],
          ],
        },
      },
      uk: {
        name: 'agent-dashboard',
        title: ['Живий офіс', 'ваших ШІ-агентів.'],
        lead: 'Коли кілька ШІ-агентів працюють одночасно, зі стіни журналів не видно, хто зайнятий, а хто зупинився годину тому. Тут кожен агент має стіл в офісі, і вистачає одного погляду.',
        who: 'Команди, де одночасно працює кілька ШІ-агентів',
        state: 'Живе демо англійською, код відкритий',
        line: 'Офіс у реальному часі для ШІ-агентів, що пишуть код: хто працює, над чим і хто надто довго простоює.',
        stage: 'Офіс у реальному часі для ШІ-агентів: хто працює, над чим і хто завис.',
        problem:
          'Кілька агентів працюють у паралельних терміналах. Стіна логів не показує одразу, хто зайнятий, а хто зупинився годину тому.',
        built:
          'Сервер стежить за журналами сесій і надсилає зміни в браузер, де кожна сесія — людина в піксельному офісі: за столом, коли працює, і в кімнатах відпочинку, коли простоює. Клацніть людину, щоб побачити, що робить агент. Будь-який інший бот підключається одним HTTP-запитом.',
        proof: [
          ['Оновлення', 'наживо через WebSocket'],
          ['Назовні', 'жодних назв проєктів, шляхів чи тексту повідомлень'],
          ['Код', 'відкритий'],
        ],
        numbers: [
          ['0', 'Змін в агентах: офіс лише читає журнали, які вони й так пишуть'],
          ['0', 'Назв проєктів, адрес файлів і текстів у браузері'],
          ['Наживо', 'Зміни видно одразу, сторінку не треба оновлювати'],
        ],
        facts: [
          ['Стек', 'Node.js, Canvas 2D, WebSocket'],
          ['Запуск', 'Локальний сервер поруч з агентами'],
          ['Кому підійде', 'Командам, де працює кілька агентів одночасно'],
        ],
        study: {
          plain:
            'Коли кілька ШІ-агентів пишуть код одночасно, важко зрозуміти, хто зайнятий. Тут кожен агент — маленький персонаж у піксельному офісі: за столом, поки працює, і блукає, коли простоює. Одного погляду досить, щоб побачити, хто зупинився.',
          steps: [
            [
              'Подивіться, хто працює',
              'Хто за столом, той зайнятий. Хто пішов до кімнат відпочинку, той простоює.',
            ],
            [
              'Клацніть персонажа',
              'Картка показує, що агент робить просто зараз: читає файл, виконує команду, думає.',
            ],
            [
              'Підключіть своїх',
              'Офіс запускається поруч з агентами й сам знаходить їхні сесії. Інших ботів теж можна додати.',
            ],
          ],
          flow: [
            { label: 'Журнали сесій', note: 'Файли, які агенти й так пишуть' },
            { label: 'Спостерігач', note: 'Читає нові рядки, щойно з’являються' },
            { label: 'Сервер', note: 'Node.js, тримає стан кожного агента' },
            { label: 'Живий канал', note: 'WebSocket' },
            { label: 'Офіс', note: 'Canvas 2D у браузері' },
          ],
          decisions: [
            [
              'Читати журнали, нічого не міняти',
              'Агентів не змінюють і не обгортають. Панель лише читає файли, які вони вже пишуть.',
            ],
            [
              'Нічого приватного не виходить із сервера',
              'Браузер отримує знеособлених людей зі станом і типом дії. Назви проєктів, шляхи до файлів і текст повідомлень лишаються на машині.',
            ],
            [
              'Сцена замість таблиці',
              'Хто зайнятий, а хто простоює, видно здалеку — зі списку статусів так не побачиш.',
            ],
          ],
        },
      },
    },
  },
  {
    slug: 'crm-pro',
    film: '/v/crmx',
    short: { en: 'Sales CRM', uk: 'CRM для продажів' },
    kind: 'live',
    demo: 'https://crm-pro.btwstudio.dev',
    repo: 'https://github.com/btw-hash/crm-pro',
    video: true,
    poster: 'crm-pro.webp',
    onStage: true,
    checked: true,
    text: {
      en: {
        name: 'crm-pro',
        title: ['A sales CRM with', 'an AI assistant.'],
        lead: 'A sales team lives in spreadsheets, the manager cannot see stalled deals, and nobody trusts a chatbot that invents figures. Here everyone has a workspace, and the assistant takes its numbers from the same data as the screens.',
        who: 'Sales teams and distributors',
        state: 'A live demo, the company and the data are invented',
        line: 'A CRM for a B2B sales department: six role workspaces, a deal board, analytics and an assistant that reads the same numbers the team does.',
        stage:
          'A sales CRM with an AI assistant: six role workspaces, a deal board, analytics and an ERP layer.',
        problem:
          'A sales team that lives in spreadsheets and an accounting system. Managers cannot see stalled deals, and nobody trusts a chatbot that invents figures.',
        built:
          'A full CRM with role-based workspaces from head of sales to logistics. The assistant answers from deterministic calculations over the same data the screens show. The accounting system and the model both sit behind interfaces, so a stub can be swapped for the real thing in one place.',
        proof: [
          ['Automated tests', '1,031'],
          ['Role workspaces', '6'],
          ['Checks before every merge', 'types, lint, tests, build'],
        ],
        numbers: [
          ['1,031', 'Automated tests make sure nothing breaks'],
          ['4', 'Checks every change passes before it gets into the system'],
          ['Code does the math', 'The AI only puts the answer into words'],
        ],
        facts: [
          ['Built with', 'Next.js 16, React 19, Prisma, PostgreSQL'],
          ['Model', 'Behind an interface; provider is replaceable'],
          ['Runs as', 'Docker Compose: app, database, mock ERP'],
          ['Good fit for', 'Sales teams, distributors, internal back offices'],
        ],
        study: {
          plain:
            'A sales department works in one place instead of spreadsheets. Each person sees only their part of the job: the head of sales sees the whole team, a manager sees their own deals, logistics sees what ships today. An assistant answers questions about the numbers, and it reads the same numbers the screens show.',
          steps: [
            [
              'Pick a role',
              'The demo has six logins, from head of sales to logistics. Each opens a different workspace.',
            ],
            [
              'Move a deal',
              'Deals sit on a board and pass from stage to stage, down to accounting and dispatch.',
            ],
            [
              'Ask the assistant',
              'It takes its numbers from the same CRM, so a figure in the chat matches the figure on the screen.',
            ],
          ],
          flow: [
            { label: 'Screens', note: 'Pages and forms; they only call use-cases' },
            { label: 'Use-cases', note: 'Business actions; they depend on interfaces' },
            { label: 'Domain', note: 'Entities and rules; imports nothing else' },
            {
              label: 'Adapters',
              note: 'Database, accounting system, model; chosen by configuration',
            },
          ],
          flowNote:
            'Dependencies point inward. Swapping a stub for the real accounting system, or one model provider for another, happens in one file.',
          decisions: [
            [
              'The assistant computes, the model words it',
              'Figures come from deterministic calculations over the same data as the screens. The model never makes up a number.',
            ],
            [
              'Everything outside sits behind an interface',
              'The accounting system, the model and the database are adapters. The demo runs on stubs and an in-memory store; a real deployment swaps them in one place.',
            ],
            [
              'A guard on what leaves for the model',
              'Outgoing text is scanned for amounts, company-name suffixes and tax-number shapes. A hit blocks the call before it reaches the network.',
            ],
            [
              'Six roles, one codebase',
              'Each role gets its own workspace. The technologist works a test queue that carries no commercial data.',
            ],
          ],
        },
      },
      uk: {
        name: 'crm-pro',
        title: ['CRM для продажів', 'із ШІ-асистентом.'],
        lead: 'Відділ продажів живе в таблицях, керівник не бачить завислих угод, а боту, який вигадує цифри, ніхто не вірить. Тут кожен має свій кабінет, а асистент бере числа з тих самих даних, що й екрани.',
        who: 'Відділи продажів і дистриб’ютори',
        state: 'Живе демо англійською, компанія й дані вигадані',
        line: 'CRM для B2B-продажів: шість рольових кабінетів, дошка угод, аналітика й асистент, який бачить ті самі цифри, що й команда.',
        stage:
          'CRM для продажів із ШІ-асистентом: шість рольових кабінетів, дошка угод, аналітика та шар обліку.',
        problem:
          'Відділ продажів живе в таблицях та обліковій системі. Керівник не бачить завислих угод, а чат-боту, який вигадує цифри, ніхто не вірить.',
        built:
          'Повноцінна CRM із кабінетами від керівника продажів до логіста. Асистент відповідає на основі детермінованих розрахунків за тими самими даними, що й екрани. Облікова система та модель стоять за інтерфейсами, тож заглушку можна замінити справжньою інтеграцією в одному місці.',
        proof: [
          ['Автоматичні тести', '1 031'],
          ['Рольові кабінети', '6'],
          ['Перевірки перед кожним злиттям', 'типи, лінтер, тести, збірка'],
        ],
        numbers: [
          ['1 031', 'Автоматичний тест стежить, щоб нічого не зламалося'],
          ['4', 'Перевірки проходить кожна зміна, перш ніж потрапити в систему'],
          ['Цифри рахує код', 'ШІ лише складає з них відповідь'],
        ],
        facts: [
          ['Стек', 'Next.js 16, React 19, Prisma, PostgreSQL'],
          ['Модель', 'За інтерфейсом; постачальника можна замінити'],
          ['Запуск', 'Docker Compose: застосунок, база, макет обліку'],
          ['Кому підійде', "Відділи продажів, дистриб'ютори, бек-офіси"],
        ],
        study: {
          plain:
            'Відділ продажів працює в одному місці замість таблиць. Кожен бачить лише свою частину роботи: керівник відділу — усю команду, менеджер — власні угоди, логіст — що сьогодні відвантажується. Асистент відповідає на запитання про цифри і читає ті самі цифри, що й екрани.',
          steps: [
            [
              'Оберіть роль',
              'У демо шість входів, від керівника продажів до логіста. Кожен відкриває свій робочий простір.',
            ],
            [
              'Пересуньте угоду',
              'Угоди лежать на дошці та йдуть від етапу до етапу, аж до бухгалтерії й відвантаження.',
            ],
            [
              'Запитайте асистента',
              'Він бере числа з даних цієї ж CRM, тож цифра в чаті збігається з цифрою на екрані.',
            ],
          ],
          flow: [
            { label: 'Екрани', note: 'Сторінки й форми; викликають лише сценарії' },
            { label: 'Сценарії', note: 'Бізнес-дії; залежать від інтерфейсів' },
            { label: 'Домен', note: 'Сутності й правила; нічого не імпортує' },
            { label: 'Адаптери', note: 'База, облікова система, модель; обираються конфігурацією' },
          ],
          flowNote:
            'Залежності спрямовані всередину. Заглушку на справжню облікову систему чи одного провайдера моделі на іншого міняють в одному файлі.',
          decisions: [
            [
              'Рахує код, формулює модель',
              'Цифри беруться з детермінованих розрахунків за тими самими даними, що й екрани. Модель чисел не вигадує.',
            ],
            [
              'Усе зовнішнє — за інтерфейсом',
              'Облікова система, модель і база є адаптерами. Демо працює на заглушках і сховищі в пам’яті; у справжньому розгортанні їх міняють в одному місці.',
            ],
            [
              'Запобіжник на те, що йде до моделі',
              'Вихідний текст перевіряється на суми, форми власності в назвах і числа, схожі на податкові. Збіг блокує виклик ще до мережі.',
            ],
            [
              'Шість ролей, один код',
              'У кожної ролі свій робочий простір. Технолог працює з чергою тестів, де немає комерційних даних.',
            ],
          ],
        },
      },
    },
  },
  {
    slug: 'nox',
    film: '/v/nox.{lang}',
    short: {
      en: 'Personal assistant',
      uk: 'Особистий асистент',
    },
    kind: 'private',
    video: true,
    poster: 'nox.webp',
    onStage: true,
    text: {
      en: {
        name: 'nox',
        title: ['A personal assistant', 'in daily use.'],
        line: 'One phone app for the day: the power schedule, the devices at home, events and a diary, with a bot in Telegram beside it. In use every day since April 2026.',
        stage: '',
        problem:
          'The power schedule, the TV, the vacuum, letters and tasks each live in an app of their own, and most assistants are demos that nobody opens a month later.',
        built:
          'One app built like a device with real keys. It shows what matters now, runs the things at home and gathers signals into one short list. The same assistant answers in Telegram.',
        proof: [
          ['In daily use since', 'April 2026'],
          ['Releases shipped through pull requests', '60'],
          ['Side effects', 'smoke-tested against the live system'],
        ],
        proofNote: 'The screens in the recording show made-up data.',
        numbers: [
          ['60', 'Releases shipped through pull requests'],
          ['April 2026', 'In daily use since'],
          ['Checked live', 'Side effects are smoke-tested against the running system'],
        ],
        facts: [
          ['Built with', 'TypeScript, grammY, SQLite, Claude Agent SDK'],
          ['Clients', 'Telegram, Android with over-the-air updates'],
          ['Code', 'Private'],
        ],
        study: {
          plain:
            'One assistant for the small things that eat a day: when the power goes off, what is on at home, what came in and what is left to do.',
          steps: [
            [
              'See the day on one dial',
              'When the power is on, when it goes off and how long is left. Press a part of the dial to read its hours.',
            ],
            [
              'Run the home from one screen',
              'TV, volume, fans and the vacuum. Every key answers at once and shows whether the command got through.',
            ],
            [
              'Clear events and tasks',
              'Signals are grouped by source, one notification per batch. The tasks of the day are one tap away.',
            ],
          ],
          flow: [
            {
              label: 'Clients',
              note: 'Telegram bot and an Android app',
            },
            {
              label: 'API',
              note: 'One door for every client',
            },
            {
              label: 'Core',
              note: 'Power, home, events, diary',
            },
            {
              label: 'Memory and model',
              note: 'SQLite for state, Claude for reasoning',
            },
          ],
          decisions: [
            [
              'Keys that look like keys',
              'A key goes down, lights up while the command is on its way and shows the result. You never press twice to make sure.',
            ],
            [
              'One alert per outage',
              'While the server is known to be down, alerts about everything that depends on it are held back.',
            ],
            [
              'Repairs are a short, named list',
              'It may restart one named container. Anything wider waits for a person.',
            ],
            [
              'The interface updates without reinstalling',
              'The Android shell is rebuilt only when native code changes; the rest arrives over the air.',
            ],
          ],
        },
      },
      uk: {
        name: 'nox',
        title: ['Особистий асистент', 'у щоденній роботі.'],
        line: 'Один застосунок на весь день: графік світла, пристрої вдома, події та щоденник, а поруч бот у Telegram. Працює щодня з квітня 2026 року.',
        stage: '',
        problem:
          'Графік світла, телевізор, пилосос, листи й справи живуть кожен у своєму застосунку, а більшість асистентів за місяць ніхто не відкриває.',
        built:
          'Один застосунок, зроблений як прилад зі справжніми клавішами. Показує головне на зараз, керує речами вдома й збирає сигнали в короткий список. Той самий асистент відповідає в Telegram.',
        proof: [
          ['У щоденній роботі з', 'квітня 2026'],
          ['Релізи через pull request', '60'],
          ['Побічні дії', 'перевірені на живій системі'],
        ],
        proofNote: 'На екранах у відео вигадані дані.',
        numbers: [
          ['60', 'Релізів через pull request'],
          ['Квітень 2026', 'Відколи в щоденній роботі'],
          ['Перевірено наживо', 'Побічні дії перевіряємо на живій системі'],
        ],
        facts: [
          ['Стек', 'TypeScript, grammY, SQLite, Claude Agent SDK'],
          ['Клієнти', 'Telegram, Android з оновленням без перевстановлення'],
          ['Код', 'Закритий'],
        ],
        study: {
          plain:
            'Один асистент для дрібниць, що з’їдають день: коли вимкнуть світло, що ввімкнено вдома, що прийшло й що ще зробити.',
          steps: [
            [
              'Бачте весь день на циферблаті',
              'Коли світло є, коли його вимкнуть і скільки лишилось. Натисніть на частину кола, щоб прочитати години.',
            ],
            [
              'Керуйте домом з одного екрана',
              'Телевізор, гучність, вентилятори й пилосос. Кожна клавіша відповідає одразу й показує, чи дійшла команда.',
            ],
            [
              'Розбирайте події та справи',
              'Сигнали зібрано за джерелом, одне сповіщення на пачку. Справи на день за один дотик.',
            ],
          ],
          flow: [
            {
              label: 'Клієнти',
              note: 'Telegram-бот і застосунок для Android',
            },
            {
              label: 'API',
              note: 'Одні двері для всіх клієнтів',
            },
            {
              label: 'Ядро',
              note: 'Світло, дім, події, щоденник',
            },
            {
              label: 'Пам’ять і модель',
              note: 'SQLite для стану, Claude для міркувань',
            },
          ],
          decisions: [
            [
              'Клавіші, схожі на клавіші',
              'Клавіша опускається, світиться, поки команда йде, і показує результат. Не треба тиснути вдруге, щоб упевнитись.',
            ],
            [
              'Одна тривога на відключення',
              'Поки відомо, що сервер лежить, тривоги про все залежне від нього притримуються.',
            ],
            [
              'Ремонти: короткий іменований перелік',
              'Він може перезапустити один названий контейнер. Усе ширше чекає на людину.',
            ],
            [
              'Інтерфейс оновлюється без перевстановлення',
              'Оболонку для Android перезбирають лише при зміні нативного коду; решта приходить повітрям.',
            ],
          ],
        },
      },
    },
  },
  {
    slug: 'citewise',
    film: '/v/citex-b',
    short: { en: 'Answers from documents', uk: 'Відповіді з документів' },
    kind: 'live',
    demo: 'https://citewise.btwstudio.dev',
    repo: 'https://github.com/btw-hash/citewise',
    video: true,
    poster: 'citewise.webp',
    onStage: true,
    checked: true,
    text: {
      en: {
        name: 'citewise',
        title: ['Answers that show', 'their source.'],
        lead: 'AI often sounds right and points at a passage that says something else. This one shows the line every sentence was taken from. When the documents hold no answer, it says so.',
        who: 'Help centers, internal company rules',
        state: 'A live demo, the handbook of an invented company',
        line: 'Citewise answers questions from company documents. Every sentence carries a citation, and every citation is checked against the document before anyone sees it.',
        stage:
          'Answers from your documents where every sentence shows its source, checked in code.',
        problem:
          'A document assistant that sounds right and points at a passage that does not say what the answer claims. Prompting harder does not fix it.',
        built:
          'The answer is drafted as separate claims, each with a source and a word-for-word quote. Plain code then checks that the quote really is in that source. A claim that fails is dropped; if nothing is left, the assistant says it does not know.',
        proof: [
          ['Test questions', '22'],
          ['Right passage in the top three', '94.4%'],
          ['Answered and cited the right passage', '88.9%'],
          ['Refused questions the documents do not cover', '100%'],
          ['Citations that passed the check', '100%'],
        ],
        proofNote:
          'It gets two questions wrong, and we show them on the demo page: keyword search does not connect "lose my laptop" with "lost device".',
        numbers: [
          ['100%', 'Of questions outside the documents got an honest “I do not know”'],
          ['88.9%', 'Of questions on the documents got an answer with the right source'],
          ['22', 'Questions in the test, its result is shown in the demo'],
        ],
        facts: [
          ['Built with', 'TypeScript, Express, own BM25 search'],
          ['Model', 'Any OpenAI-compatible endpoint; runs without one'],
          ['Checks', '9 unit tests, eval gate'],
          ['Good fit for', 'Help centers, internal handbooks, policy search'],
        ],
        study: {
          plain:
            'You ask a question about your company documents and get a short answer. Next to each sentence is the exact line it came from. When the documents do not hold the answer, it says so instead of guessing.',
          steps: [
            ['Click a ready question', 'Or type your own, in plain words, as in a help chat.'],
            [
              'Open the source',
              'Click the number next to a sentence, and the line it came from lights up.',
            ],
            [
              'Ask about something else',
              'When the handbook does not cover it, the system says “I do not know” and makes nothing up.',
            ],
          ],
          flow: [
            { label: 'Documents', note: 'Markdown, one chunk per heading' },
            { label: 'Search', note: 'BM25 picks the closest passages' },
            { label: 'Draft', note: 'Claims, each with a source and a quote' },
            { label: 'Check', note: 'The quote must be in the source, word for word' },
            {
              label: 'Answer',
              note: 'Only claims that passed',
              or: { label: 'Refusal', note: 'Nothing passed' },
            },
          ],
          flowNote:
            'The model path is covered by tests against a stubbed endpoint, including a fabricated quote that must be dropped. It has not been run against a live provider yet.',
          decisions: [
            [
              'The check is code, not a prompt',
              'String matching does not depend on the model behaving. A made-up quote is dropped every time.',
            ],
            [
              'Keyword search before embeddings',
              'BM25 needs no outside service, so the demo costs nothing to run. The index sits behind one class and can be swapped for embeddings or a hybrid.',
            ],
            [
              'The model is replaceable',
              'It sits behind one interface. Without a key the answer is assembled from the best-matching sentences, so the whole pipeline runs with no model at all.',
            ],
            [
              'The misses stay visible',
              'Two test questions fail and are shown on the demo page. They mark where keyword search stops.',
            ],
          ],
        },
      },
      uk: {
        name: 'citewise',
        title: ['Відповіді, які', 'показують джерело.'],
        lead: 'ШІ часто відповідає переконливо, а посилається на абзац, де сказано інше. Цей показує рядок, з якого взято кожне речення. Коли відповіді в документах немає, він так і каже.',
        who: 'Довідкові центри, внутрішні правила компанії',
        state: 'Живе демо англійською, довідник вигаданої компанії',
        line: 'Citewise відповідає на запитання за документами компанії. Кожне речення має цитату, і кожну цитату звіряє з документом код, перш ніж її побачить людина.',
        stage:
          'Відповіді за вашими документами, де кожне речення показує джерело, перевірене кодом.',
        problem:
          'Асистент звучить переконливо, але посилається на абзац, у якому сказано інше. Суворіший промпт цього не виправляє.',
        built:
          'Відповідь складається з окремих тверджень, кожне з джерелом і дослівною цитатою. Звичайний код перевіряє, чи справді ця цитата є в джерелі. Твердження без підтвердження відкидається; якщо не лишилось нічого, асистент каже, що не знає.',
        proof: [
          ['Тестові запитання', '22'],
          ['Потрібний фрагмент серед трьох перших', '94,4%'],
          ['Відповів і процитував правильний фрагмент', '88,9%'],
          ['Відмовив на запитання поза документами', '100%'],
          ['Цитати, що пройшли перевірку', '100%'],
        ],
        proofNote:
          'На двох запитаннях система помиляється, і ми показуємо їх на сторінці демо: пошук за словами не пов’язує «загубив ноутбук» із «втраченим пристроєм».',
        numbers: [
          ['100%', 'Запитань поза документами отримали чесне «не знаю»'],
          ['88,9%', 'Запитань за документами отримали відповідь із правильним джерелом'],
          ['22', 'Запитання в тесті, його підсумок видно в самому демо'],
        ],
        facts: [
          ['Стек', 'TypeScript, Express, власний пошук BM25'],
          ['Модель', 'Будь-яка OpenAI-сумісна; працює і без неї'],
          ['Перевірки', '9 тестів, поріг якості'],
          ['Кому підійде', 'Довідкові центри, внутрішні регламенти, політики'],
        ],
        study: {
          plain:
            'Ви ставите запитання за документами компанії й отримуєте коротку відповідь. Поруч із кожним реченням видно рядок, з якого воно взяте. Якщо в документах відповіді немає, система так і каже, а не вигадує.',
          steps: [
            [
              'Натисніть готове запитання',
              'Або поставте своє, звичайними словами, як у чаті підтримки.',
            ],
            [
              'Відкрийте джерело',
              'Клацніть номер біля речення, і рядок, з якого воно взяте, підсвітиться.',
            ],
            [
              'Запитайте про інше',
              'Коли в довіднику цього немає, система каже «не знаю» й нічого не вигадує.',
            ],
          ],
          flow: [
            { label: 'Документи', note: 'Markdown, фрагмент на кожен заголовок' },
            { label: 'Пошук', note: 'BM25 знаходить найближчі фрагменти' },
            { label: 'Чернетка', note: 'Твердження з джерелом і цитатою' },
            { label: 'Перевірка', note: 'Цитата має бути в джерелі дослівно' },
            {
              label: 'Відповідь',
              note: 'Лише твердження, що пройшли',
              or: { label: 'Відмова', note: 'Не пройшло жодне' },
            },
          ],
          flowNote:
            'Шлях із моделлю покрито тестами на підставному сервері, зокрема з вигаданою цитатою, яку система має відкинути. На живому провайдері його ще не запускали.',
          decisions: [
            [
              'Перевіряє код, а не промпт',
              'Порівняння рядків не залежить від поведінки моделі. Вигадану цитату відкидає щоразу.',
            ],
            [
              'Пошук за словами до ембедингів',
              'BM25 не потребує зовнішніх сервісів, тож демо нічого не коштує. Індекс схований за одним класом, його можна замінити на ембединги чи гібрид.',
            ],
            [
              'Модель можна замінити',
              'Вона стоїть за одним інтерфейсом. Без ключа відповідь складається з найближчих речень, тож увесь ланцюжок працює й без моделі.',
            ],
            [
              'Промахи лишаються на видноті',
              'Два тестові запитання не проходять і показані на сторінці демо. Вони позначають межу пошуку за словами.',
            ],
          ],
        },
      },
    },
  },
  {
    slug: 'docfields',
    film: '/v/docx',
    short: { en: 'Invoices, checked', uk: 'Рахунки без помилок' },
    kind: 'live',
    demo: 'https://docfields.btwstudio.dev',
    repo: 'https://github.com/btw-hash/docfields',
    video: true,
    poster: 'docfields.webp',
    onStage: true,
    checked: true,
    text: {
      en: {
        name: 'docfields',
        title: ['Invoices that', 'add up.'],
        lead: 'Mistakes in a copied invoice are easy to miss: a dropped line, two swapped digits. Here code re-computes every sum, and a doubtful place shows at once, next to the line it was read from.',
        who: 'Accounting, logistics, back office',
        state: 'A live demo, the invoices are invented',
        line: 'Upload an invoice and get structured fields. Every number is re-computed in code and reviewed next to the line it was read from.',
        stage:
          'Invoices turned into data, with every total re-computed and reviewed next to the source line.',
        problem:
          'Whatever reads a document can be wrong in a way that looks fine: a dropped line, a swapped digit, a total taken from the wrong row.',
        built:
          'Extraction and checking are separate. After the fields are read, code verifies the arithmetic: quantity times price, line items against the subtotal, subtotal plus tax against the total. Anything that fails is marked with a plain reason, and a person fixes it on a review screen that re-checks as they type.',
        proof: [
          ['Sample invoices, three layouts, two currencies', '8'],
          ['Fields read correctly on the samples', '64 of 64'],
          ['Deliberately broken invoices caught', '2 of 2'],
          ['Automated tests', '34'],
        ],
        proofNote:
          'We wrote both the samples and the rules, so these numbers do not yet prove accuracy on your invoices. The known limits are listed next to the code.',
        numbers: [
          ['64 of 64', 'Fields read correctly on eight samples'],
          ['2 of 2', 'Broken invoices were caught'],
          ['34', 'Automated tests'],
        ],
        facts: [
          ['Built with', 'TypeScript, Express, PDF text extraction'],
          ['Model', 'Optional; a rule-based reader runs by default'],
          ['Output', 'JSON, after a human review step'],
          ['Good fit for', 'Accounting intake, logistics paperwork, back office'],
        ],
        study: {
          plain:
            'You upload an invoice and get its fields as data: vendor, dates, amounts, line items. Before you see them, code re-does the arithmetic. Anything that does not add up is marked with the reason, next to the line of the document it was read from.',
          steps: [
            [
              'Look at the mistake',
              'The first invoice is broken on purpose: its lines do not add up to the subtotal.',
            ],
            [
              'Correct the number',
              'The check runs again as you type and shows what still does not add up.',
            ],
            [
              'Take another invoice',
              'Open one more sample or upload a PDF. The finished data is copied with one click.',
            ],
          ],
          flow: [
            { label: 'PDF', note: 'Text layer, lines rebuilt from positions' },
            { label: 'Read', note: 'Rules by default; a model is optional' },
            { label: 'Check', note: 'Arithmetic, dates and sources, in code' },
            { label: 'Review', note: 'A person fixes what is flagged' },
            { label: 'JSON', note: 'Exported after the review' },
          ],
          flowNote:
            'Scanned pages without a text layer are rejected; there is no OCR. The model path is tested against a stubbed endpoint and has not been run on a live provider yet.',
          decisions: [
            [
              'Reading and checking are separate',
              'Arithmetic does not depend on the reader behaving, so the same checks run on rules and on a model.',
            ],
            [
              'Rules first, model optional',
              'The default reader is deterministic and needs no key, so the demo is free and repeatable.',
            ],
            [
              'A person stays in the loop',
              'A wrong vendor name can still add up. The review screen exists for what arithmetic cannot catch.',
            ],
            [
              'Limits are written down',
              'Whole-number prices, wrapped descriptions and scanned pages are listed in the repository as known gaps.',
            ],
          ],
        },
      },
      uk: {
        name: 'docfields',
        title: ['Рахунки, в яких', 'усе сходиться.'],
        lead: 'Помилку в перенесеному рахунку легко не помітити: загублений рядок, переставлені цифри. Тут усі суми перераховує код, а сумнівне місце видно одразу, поруч із рядком, звідки його взято.',
        who: 'Бухгалтерія, логістика, бек-офіс',
        state: 'Живе демо англійською, рахунки вигадані',
        line: 'Завантажте рахунок і отримайте структуровані поля. Кожне число перераховує код, а людина перевіряє його поруч із рядком, звідки його взято.',
        stage:
          'Рахунки перетворюються на дані: кожен підсумок перераховано й показано поруч із рядком-джерелом.',
        problem:
          'Хоч би що читало документ, воно може помилитися непомітно: загублений рядок, переставлена цифра, підсумок не з того рядка.',
        built:
          'Витягування й перевірка розділені. Після читання полів код перевіряє арифметику: кількість на ціну, рядки проти проміжного підсумку, підсумок із податком проти загальної суми. Усе, що не зійшлося, позначається зі зрозумілою причиною, а людина виправляє це на екрані, який перераховує все під час введення.',
        proof: [
          ['Зразки рахунків, три макети, дві валюти', '8'],
          ['Поля, прочитані правильно на зразках', '64 із 64'],
          ['Навмисно зіпсовані рахунки виявлено', '2 із 2'],
          ['Автоматичні тести', '34'],
        ],
        proofNote:
          'І зразки, і правила писали ми самі, тож ці числа ще не доводять точності на ваших рахунках. Відомі обмеження перелічено поруч із кодом.',
        numbers: [
          ['64 із 64', 'Полів прочитано правильно на восьми зразках'],
          ['2 із 2', 'Зіпсованих рахунків система помітила'],
          ['34', 'Автоматичні тести'],
        ],
        facts: [
          ['Стек', 'TypeScript, Express, читання тексту з PDF'],
          ['Модель', "Необов'язкова; типово працюють правила"],
          ['Результат', 'JSON після перевірки людиною'],
          ['Кому підійде', 'Бухгалтерія, логістика, бек-офіс'],
        ],
        study: {
          plain:
            'Ви завантажуєте рахунок і отримуєте його поля як дані: постачальник, дати, суми, рядки. Перш ніж ви їх побачите, код перераховує арифметику. Усе, що не сходиться, позначено з причиною — поруч із рядком документа, з якого це прочитано.',
          steps: [
            [
              'Подивіться на помилку',
              'Перший рахунок навмисно зіпсовано: рядки в ньому не сходяться із сумою до податку.',
            ],
            [
              'Виправте число',
              'Перевірка повторюється, поки ви пишете, і показує, що ще не сходиться.',
            ],
            [
              'Візьміть інший рахунок',
              'Відкрийте ще один зразок або завантажте PDF. Готові дані копіюються одним кліком.',
            ],
          ],
          flow: [
            { label: 'PDF', note: 'Текстовий шар, рядки відновлено за позиціями' },
            { label: 'Читання', note: 'Типово правила; модель за бажанням' },
            { label: 'Перевірка', note: 'Арифметика, дати й джерела — кодом' },
            { label: 'Рев’ю', note: 'Людина виправляє позначене' },
            { label: 'JSON', note: 'Експорт після перевірки людиною' },
          ],
          flowNote:
            'Скановані сторінки без текстового шару відхиляються: розпізнавання немає. Шлях із моделлю покрито тестами на підставному сервері, на живому провайдері його ще не запускали.',
          decisions: [
            [
              'Читання і перевірка розділені',
              'Арифметика не залежить від того, хто читав документ, тож ті самі перевірки працюють і для правил, і для моделі.',
            ],
            [
              'Спершу правила, модель за бажанням',
              'Типовий читач детермінований і не потребує ключа, тому демо безкоштовне й відтворюване.',
            ],
            [
              'Людина лишається в процесі',
              'Неправильна назва постачальника може сходитися арифметично. Екран рев’ю існує для того, чого арифметика не ловить.',
            ],
            [
              'Обмеження записані',
              'Ціни без копійок, перенесені описи та скановані сторінки перелічено в репозиторії як відомі прогалини.',
            ],
          ],
        },
      },
    },
  },
  {
    slug: 'vault-research-agent',
    film: '/v/vault-b.{lang}',
    short: { en: 'Several agents, one answer', uk: 'Кілька агентів, одна відповідь' },
    kind: 'code',
    repo: 'https://github.com/btw-hash/vault-research-agent',
    video: true,
    poster: 'vault-research-agent.webp',
    onStage: false,
    checked: true,
    text: {
      en: {
        name: 'vault-research-agent',
        title: ['Several agents,', 'one cited answer.'],
        lead: 'Ask one question of a big pile of notes, and AI often answers with confidence and misses half. Here several agents search in parallel, and one more AI sends a weak answer back for another pass.',
        who: 'Research over internal notes and documents',
        state: 'A command-line tool, the code is open',
        line: 'A command-line research pipeline over a notes vault: a planner splits the question, workers search in parallel, and a judge sends weak answers back.',
        stage: '',
        problem:
          'One model call over a large body of notes either misses half of it or answers with confidence it has not earned.',
        built:
          'A planner breaks the question into sub-questions and a router decides how deep each one goes. Workers read the vault through a standard tool protocol in parallel, a synthesizer writes a structured answer with sources, and a judge scores it. Below the threshold, the answer is revised.',
        proof: [
          ['Evaluation set', '15 questions'],
          ['Judged on', 'groundedness, relevance, completeness'],
          ['Regression gate', 'the run fails below a set score'],
        ],
        numbers: [
          ['15', 'Questions in the set we test the agent with'],
          ['0.70', 'A score out of one, and below it the answer is rewritten'],
          ['3', 'Scores: backed by sources, on the point, complete'],
        ],
        facts: [
          ['Built with', 'TypeScript, Claude, Model Context Protocol'],
          ['Runs as', 'A command-line tool; a demo vault is bundled'],
          ['Good fit for', 'Research over internal notes and documentation'],
        ],
        study: {
          plain:
            'Ask one question of a large pile of notes and a single pass will miss half of it. This tool splits the question into parts, researches each part separately, writes one answer with its sources, and then grades its own answer. A weak answer is sent back for another try.',
          steps: [
            ['Ask a question', 'In the command line, in plain language.'],
            ['Watch it work', 'The plan, the parallel searches and the draft appear live.'],
            [
              'Get an answer with sources',
              'It is graded first; below the pass mark it is revised before you see it.',
            ],
          ],
          flow: [
            { label: 'Planner', note: 'Splits the question into 2 to 5 parts' },
            { label: 'Router', note: 'Quick, deep or impossible, per part' },
            { label: 'Workers', note: 'Search the notes in parallel through MCP' },
            { label: 'Synthesizer', note: 'One structured answer with sources' },
            { label: 'Judge', note: 'Scores it; a low score sends it back' },
          ],
          flowNote:
            'It runs from a clean clone with a bundled demo vault and a mock model, so no API key is needed to see the pipeline.',
          decisions: [
            [
              'A small model plans, a larger one writes',
              'Planning and routing use the fast model; synthesis and judging use the stronger one.',
            ],
            [
              '"Impossible" is a valid route',
              'A part the notes cannot answer is marked as such instead of being forced into an answer.',
            ],
            [
              'The notes are reached through a standard protocol',
              'Workers use MCP tools, so the same pipeline can be pointed at another source.',
            ],
            [
              'A score gates the run',
              'The evaluation set fails the run when the judged score drops below the threshold.',
            ],
          ],
        },
      },
      uk: {
        name: 'vault-research-agent',
        title: ['Кілька агентів,', 'одна відповідь із джерелами.'],
        lead: 'На одне запитання до великої купи нотаток ШІ часто відповідає впевнено, але пропускає половину. Тут кілька агентів шукають паралельно, а ще один ШІ повертає слабку відповідь на доопрацювання.',
        who: 'Дослідження за внутрішніми нотатками й документами',
        state: 'Інструмент для командного рядка, код відкритий',
        line: 'Дослідницький конвеєр у командному рядку над сховищем нотаток: планувальник ділить запитання, виконавці шукають паралельно, суддя повертає слабкі відповіді.',
        stage: '',
        problem:
          'Один виклик моделі над великим масивом нотаток або пропускає половину, або відповідає впевненіше, ніж має підстави.',
        built:
          'Планувальник розбиває запитання на підзапитання, а маршрутизатор вирішує, наскільки глибоко йти в кожне. Виконавці паралельно читають сховище через стандартний протокол інструментів, синтезатор пише структуровану відповідь із джерелами, суддя її оцінює. Якщо оцінка нижча за поріг, відповідь переписується.',
        proof: [
          ['Набір для оцінювання', '15 запитань'],
          ['Критерії судді', 'обґрунтованість, доречність, повнота'],
          ['Регресійний поріг', 'прогін падає нижче заданої оцінки'],
        ],
        numbers: [
          ['15', 'Запитань у наборі, яким перевіряємо агента'],
          ['0,70', 'Бал з одиниці, нижче якого відповідь переписується'],
          ['3', 'Оцінки: чи є опора на джерела, чи по суті, чи повно'],
        ],
        facts: [
          ['Стек', 'TypeScript, Claude, Model Context Protocol'],
          ['Запуск', 'Інструмент командного рядка; демо-сховище в комплекті'],
          ['Кому підійде', 'Дослідження за внутрішніми нотатками й документацією'],
        ],
        study: {
          plain:
            'Якщо поставити одне запитання великій купі нотаток, за один прохід половину буде пропущено. Цей інструмент розбиває запитання на частини, досліджує кожну окремо, пише одну відповідь із джерелами, а потім сам її оцінює. Слабку відповідь повертає на доопрацювання.',
          steps: [
            ['Поставте запитання', 'У командному рядку, звичайною мовою.'],
            ['Стежте за роботою', 'План, паралельні пошуки й чернетка з’являються наживо.'],
            [
              'Отримайте відповідь із джерелами',
              'Спершу її оцінюють; нижче прохідного бала вона переписується ще до того, як ви її побачите.',
            ],
          ],
          flow: [
            { label: 'Планувальник', note: 'Ділить запитання на 2–5 частин' },
            { label: 'Маршрутизатор', note: 'Швидко, глибоко або неможливо — для кожної частини' },
            { label: 'Виконавці', note: 'Паралельно шукають у нотатках через MCP' },
            { label: 'Синтезатор', note: 'Одна структурована відповідь із джерелами' },
            { label: 'Суддя', note: 'Оцінює; низький бал повертає назад' },
          ],
          flowNote:
            'Запускається з чистого клону з демо-сховищем і підставною моделлю, тож побачити весь ланцюжок можна без API-ключа.',
          decisions: [
            [
              'Мала модель планує, більша пише',
              'Планування й маршрутизацію робить швидка модель; синтез і оцінку — сильніша.',
            ],
            [
              '«Неможливо» — теж маршрут',
              'Частину, на яку нотатки не відповідають, так і позначено, а не натягнуто на відповідь.',
            ],
            [
              'До нотаток — через стандартний протокол',
              'Виконавці користуються інструментами MCP, тож той самий ланцюжок можна спрямувати на інше джерело.',
            ],
            [
              'Бал є умовою проходження',
              'Набір для оцінки завалює запуск, коли бал судді падає нижче порога.',
            ],
          ],
        },
      },
    },
  },
  {
    slug: 'benchmark-cc',
    film: '/v/bench.{lang}',
    short: { en: 'What a setup really adds', uk: 'Скільки дають налаштування' },
    kind: 'code',
    repo: 'https://github.com/btw-hash/benchmark-cc',
    video: true,
    poster: 'benchmark-cc.webp',
    onStage: false,
    checked: true,
    text: {
      en: {
        name: 'benchmark-cc',
        title: ['What an AI setup', 'really adds.'],
        lead: 'Teams give their AI assistant more and more instructions and agents and judge the result by eye. We gave the same tasks to seven setups: the quality is almost the same, and the richest setup costs 20% more.',
        who: 'Teams that write code with AI agents',
        state: 'A study of ours, the code and the report are open',
        line: 'An A/B harness that shows what each layer of an AI coding setup adds in quality, time and cost.',
        stage: '',
        problem:
          'Teams pile instructions, agents and skills onto their coding assistant and judge the result by feel.',
        built:
          'The harness runs the same isolated tasks under different configurations, records tokens, time and cost, and has a model judge the quality. The published run compares seven setups.',
        proof: [
          ['Runs in the published report', '390'],
          ['Setups compared', '7'],
          ['Tasks', '13'],
          ['Judged quality across setups', '9.3 to 9.5 of 10'],
        ],
        numbers: [
          ['390', 'Runs, the same 13 tasks for every setup'],
          ['7', 'Setups, from an empty one to a full one'],
          ['9.3–9.5', 'Quality out of 10 in every setup, a hardly visible difference'],
        ],
        facts: [
          ['Built with', 'Node.js, Claude Code'],
          ['Output', 'A report with per-task tables'],
          ['Good fit for', 'Teams standardizing how they use coding agents'],
        ],
        study: {
          plain:
            'People add instructions, agents and skills to their AI coding assistant and judge the result by feel. This harness runs the same tasks under each setup and measures what actually changed: quality, time and cost.',
          steps: [
            [
              'Took seven setups',
              'From a bare AI with no setup to a full set of instructions and agents.',
            ],
            [
              'Gave each the same tasks',
              'Every run starts clean. We record the time, the cost and the result.',
            ],
            [
              'Compared them',
              'One more AI judges the quality, and the report puts the setups side by side.',
            ],
          ],
          flow: [
            { label: 'Tasks', note: '13, each isolated' },
            { label: 'Setups', note: '7 configurations' },
            { label: 'Runs', note: '390, with tokens, time and cost' },
            { label: 'Judge', note: 'A model scores the quality' },
            { label: 'Report', note: 'Tables per setup and per task' },
          ],
          decisions: [
            [
              'Isolated tasks',
              'Each run starts clean, so one setup cannot benefit from what another left behind.',
            ],
            [
              'Several samples per pair',
              'Runs are repeated to see the spread, not one lucky result.',
            ],
            [
              'The dull result is published as is',
              'On these tasks configuration barely moved quality, and the richest setups cost about 20% more per run.',
            ],
          ],
        },
      },
      uk: {
        name: 'benchmark-cc',
        title: ['Скільки насправді дають', 'налаштування ШІ.'],
        lead: 'Команди додають ШІ-асистентові все більше інструкцій і агентів, а результат оцінюють на око. Ми дали однакові завдання семи наборам налаштувань: якість майже та сама, а найбагатший набір на 20% дорожчий.',
        who: 'Команди, що пишуть код із ШІ-агентами',
        state: 'Дослідження студії, код і звіт відкриті',
        line: 'Стенд A/B-порівняння, який показує, що додає кожен шар налаштувань ШІ-асистента для коду: якість, час і вартість.',
        stage: '',
        problem:
          'Команди навішують на асистента інструкції, агентів і навички, а результат оцінюють на відчуття.',
        built:
          'Стенд запускає однакові ізольовані завдання за різних конфігурацій, записує токени, час і вартість, а якість оцінює модель-суддя. В опублікованому прогоні порівняно сім конфігурацій.',
        proof: [
          ['Прогони в опублікованому звіті', '390'],
          ['Порівняні конфігурації', '7'],
          ['Завдання', '13'],
          ['Оцінка якості за конфігураціями', 'від 9,3 до 9,5 з 10'],
        ],
        numbers: [
          ['390', 'Запусків, для кожного набору ті самі 13 завдань'],
          ['7', 'Наборів налаштувань, від порожнього до повного'],
          ['9,3–9,5', 'Оцінка якості з 10 у всіх наборів, різниця майже непомітна'],
        ],
        facts: [
          ['Стек', 'Node.js, Claude Code'],
          ['Результат', 'Звіт із таблицями за кожним завданням'],
          ['Кому підійде', 'Командам, що стандартизують роботу з агентами'],
        ],
        study: {
          plain:
            'Люди додають до свого ШІ-асистента для коду інструкції, агентів і навички, а результат оцінюють на око. Цей стенд запускає ті самі задачі на кожній конфігурації й вимірює, що насправді змінилося: якість, час і вартість.',
          steps: [
            [
              'Узяли сім наборів',
              'Від чистого ШІ без налаштувань до повного набору інструкцій і агентів.',
            ],
            [
              'Дали кожному ті самі завдання',
              'Кожен запуск починається з чистого стану. Записуємо час, вартість і результат.',
            ],
            ['Порівняли', 'Якість оцінює ще один ШІ, а звіт ставить набори поруч.'],
          ],
          flow: [
            { label: 'Задачі', note: '13, кожна ізольована' },
            { label: 'Конфігурації', note: '7 варіантів' },
            { label: 'Запуски', note: '390, з токенами, часом і вартістю' },
            { label: 'Суддя', note: 'Модель оцінює якість' },
            { label: 'Звіт', note: 'Таблиці за конфігураціями та задачами' },
          ],
          decisions: [
            [
              'Ізольовані задачі',
              'Кожен запуск починається з чистого стану, тож одна конфігурація не користується залишками іншої.',
            ],
            [
              'Кілька проб на пару',
              'Запуски повторюються, щоб бачити розкид, а не один щасливий результат.',
            ],
            [
              'Нудний результат опубліковано як є',
              'На цих задачах конфігурація майже не змінила якість, а найбагатші набори коштували приблизно на 20% більше за запуск.',
            ],
          ],
        },
      },
    },
  },
];

export const ui = {
  en: {
    htmlLang: 'en',
    siteTitle: 'BTW Studio — AI subcontractor for agencies and studios',
    siteDesc:
      'We build assistants, document automation and agents for agencies and their clients, under the agency brand. Live demos you can open.',
    cta: {
      label: 'Get a proposal',
      note: 'Scope, timeline and price in one working day.',
    },
    sample: {
      example: 'Working example',
      title: ['A sample proposal.', 'This is what you get.'],
      desc: 'What a BTW Studio proposal contains: the task, what we build, what is left out, stages, acceptance and handover.',
      lead: 'You get a document like this within one working day after you write to us. The client and the project below are invented. The structure is the one we use.',
      badge: 'Example, invented project',
      name: 'An assistant for a network of three clinics',
      request: 'The request',
      sections: [
        [
          'What we build',
          [
            'An assistant on the clinic site that answers questions about services and prices from the price list and the clinic documents, and shows the source of every answer.',
            'Booking: the assistant collects the service, the clinic, a convenient time and a contact, and passes the request to the administrator.',
            'A handoff to a person when the answer is not in the documents. The assistant says so instead of guessing.',
            'A page where the clinic staff replace the price list themselves, without us.',
          ],
        ],
        [
          'What is left out',
          [
            'Medical advice and diagnoses. The assistant answers about services, prices and visits only.',
            'The design and the rest of the site. That part stays with your agency.',
            'Phone calls and messengers. This project covers the site; other channels are estimated separately.',
          ],
        ],
        [
          'Stages and what you see after each',
          [
            'Answers from documents. You get a link where you ask questions and see the sources.',
            "Booking and handoff. A test request arrives in the administrator's inbox.",
            'Launch on the client site. The assistant works on the live site under your brand.',
            'Every week you get a written report you can forward to your client.',
          ],
        ],
        [
          'How the work is accepted',
          [
            'Before the start we agree a list of test questions with you.',
            'The assistant answers each of them from the documents and shows the source.',
            'A question outside the documents gets a handoff to a person, not a guess.',
            'A booking request reaches the administrator with every field filled.',
          ],
        ],
        [
          'What your agency gets',
          [
            'The code in your repository, with all rights after payment.',
            'The assistant deployed and running on the client site.',
            'Tests that pass, and a short guide for the clinic staff.',
            '30 days of free fixes after handover.',
          ],
        ],
      ],
      price: [
        'Timeline and price',
        'In a real proposal this section holds one date and one fixed price. Both depend on the task, so we name them in the reply to your message, not on the site. Payment: half before the start, half at handover.',
      ],
      cta: 'Get a proposal for your project',
    },
    privacy: {
      link: 'Privacy',
      title: 'Privacy',
      desc: 'What BTW Studio keeps when you send a brief, and how to have it deleted.',
      lead: 'This page says what happens to a message you send us. It is short because we keep very little.',
      items: [
        [
          'What we receive',
          'The form passes on the text of your message, the email or Telegram handle for the reply, the language of the page and the time of sending. The Telegram bot passes on the same, your public username and the date you name.',
        ],
        [
          'Where it goes',
          'Messages from the form and the bot reach us through Telegram, and a copy may be kept on our server. Mail to team@btwstudio.dev passes through the mail services of Cloudflare and Google. We do not sell your data or share it for advertising.',
        ],
        [
          'What we use it for',
          'Only to reply to you and, if we work together, to do the work you asked for.',
        ],
        [
          'Cookies and counting',
          'Our code sets no cookies. Your browser remembers the language you pick. The site runs through Cloudflare: that service sees your IP address, may count visits and may set technical cookies for protection. To limit repeated sends, the form holds the IP address in the memory of the server and does not write it down.',
        ],
        [
          'How long we keep it and how to have it deleted',
          'We keep it until you ask us to delete it. Write to team@btwstudio.dev or to the Telegram bot, and we delete your message and contact from Telegram, the mailbox and the server.',
        ],
      ],
      back: 'Back to the home page',
    },
    brief: {
      whatPh:
        'Our client runs three clinics and wants an assistant on the site that books visits and answers from their price list.',
      sending: 'Sending…',
      sent: {
        title: 'Received. Here is what happens next',
        items: [
          'We read your message. If something is unclear, we ask one or two questions at the contact you left.',
          'Within one working day you get a written proposal: scope, timeline and price.',
          'You decide. If it does not fit, you owe us nothing, not even a reply.',
        ],
        urgent: 'Urgent? Write to us in Telegram',
        again: 'Send another message',
      },
      errors: {
        what: 'Tell us a little more about the task.',
        reply: 'Leave an email or a Telegram handle that starts with @, so we can answer.',
        rate: 'Too many messages from this address. Try again in a few minutes.',
        down: 'The form is not working right now. Please write to us in Telegram.',
        fail: 'Could not send. Please try again in a minute.',
      },
    },
    bot: {
      hello:
        'Hi. Describe what you need in one message. You can paste a brief or forward a client email here.',
      when: 'Got it. One question so the estimate is right: is there a date it has to be ready by? Pick one or type the date.',
      whenMonth: 'Within a month',
      whenQuarter: 'In one to three months',
      whenOpen: 'No date yet',
      replyNoHandle:
        'Where do we reply? Your account has no public username, so type an email or a messenger handle.',
      done: 'Thanks. You will get a written scope, timeline and price within one working day.',
      textOnly: 'I can only read text for now. Paste the brief as a message.',
    },
    notFound: { title: 'This page does not exist.', back: 'To the home page' },
  },
  uk: {
    htmlLang: 'uk',
    siteTitle: 'BTW Studio — ШІ-субпідрядник для агенцій і студій',
    siteDesc:
      'Робимо асистентів, обробку документів і агентів для агенцій та їхніх клієнтів, під брендом агенції. Живі демо, які можна відкрити.',
    cta: {
      label: 'Отримати пропозицію',
      note: 'Обсяг, термін і ціна за один робочий день.',
    },
    sample: {
      example: 'Робочий приклад',
      title: ['Зразок пропозиції.', 'Ось що ви отримаєте.'],
      desc: 'Що містить пропозиція BTW Studio: завдання, що ми робимо, що лишається поза межами, етапи, приймання й передача.',
      lead: 'Такий документ ви отримаєте протягом одного робочого дня після того, як напишете нам. Клієнт і проєкт нижче вигадані. Структура та сама, якою ми користуємося.',
      badge: 'Приклад, вигаданий проєкт',
      name: 'Асистент для мережі з трьох клінік',
      request: 'Запит',
      sections: [
        [
          'Що ми робимо',
          [
            'Асистента на сайті клініки, який відповідає на запитання про послуги й ціни за прайсом і документами клініки та показує джерело кожної відповіді.',
            'Запис на прийом: асистент збирає послугу, клініку, зручний час і контакт та передає заявку адміністраторові.',
            'Передачу людині, коли відповіді в документах немає. Асистент каже про це, а не вгадує.',
            'Сторінку, де працівники клініки самі замінюють прайс, без нас.',
          ],
        ],
        [
          'Що лишається поза межами',
          [
            'Медичні поради й діагнози. Асистент відповідає лише про послуги, ціни й запис.',
            'Дизайн і решта сайту. Ця частина лишається за вашою агенцією.',
            'Дзвінки й месенджери. Цей проєкт охоплює сайт; інші канали оцінюємо окремо.',
          ],
        ],
        [
          'Етапи і що ви бачите після кожного',
          [
            'Відповіді за документами. Ви отримуєте посилання, де ставите запитання й бачите джерела.',
            'Запис і передача людині. Тестова заявка надходить на пошту адміністратора.',
            'Запуск на сайті клієнта. Асистент працює на живому сайті під вашим брендом.',
            'Щотижня ви отримуєте письмовий звіт, який можна переслати клієнтові.',
          ],
        ],
        [
          'Як приймається робота',
          [
            'До старту погоджуємо з вами список тестових запитань.',
            'На кожне з них асистент відповідає за документами й показує джерело.',
            'На запитання поза документами асистент передає розмову людині, а не вгадує.',
            'Заявка на запис надходить адміністраторові з усіма заповненими полями.',
          ],
        ],
        [
          'Що отримує ваша агенція',
          [
            'Код у вашому репозиторії, з усіма правами після оплати.',
            'Асистента, розгорнутого на сайті клієнта.',
            'Тести, що проходять, і коротку інструкцію для працівників клініки.',
            '30 днів безкоштовних виправлень після передачі.',
          ],
        ],
      ],
      price: [
        'Термін і ціна',
        'У справжній пропозиції тут стоять одна дата й одна фіксована ціна. Обидві залежать від завдання, тож називаємо їх у відповіді на ваше повідомлення, а не на сайті. Оплата: половина до старту, половина під час передачі.',
      ],
      cta: 'Отримати пропозицію для вашого проєкту',
    },
    privacy: {
      link: 'Конфіденційність',
      title: 'Конфіденційність',
      desc: 'Що BTW Studio зберігає, коли ви надсилаєте бриф, і як це видалити.',
      lead: 'Ця сторінка пояснює, що відбувається з повідомленням, яке ви нам надсилаєте. Вона коротка, бо зберігаємо ми дуже мало.',
      items: [
        [
          'Що ми отримуємо',
          'Форма передає текст повідомлення, пошту або нік у Telegram для відповіді, мову сторінки й час надсилання. Telegram-бот передає те саме, ваш публічний нік і термін, який ви назвете.',
        ],
        [
          'Куди це потрапляє',
          'Повідомлення з форми й бота приходять до нас через Telegram, а копія може зберігатися на нашому сервері. Листи на team@btwstudio.dev проходять через поштові сервіси Cloudflare і Google. Ми не продаємо ваші дані й не передаємо їх для реклами.',
        ],
        [
          'Для чого ми це використовуємо',
          'Лише щоб відповісти вам і, якщо ми працюватимемо разом, виконати замовлену роботу.',
        ],
        [
          'Cookies і лічильник',
          'Наш код не ставить cookies. Вибрану мову запам’ятовує ваш браузер. Сайт працює через Cloudflare: цей сервіс бачить вашу IP-адресу, може рахувати відвідування і ставити технічні cookies для захисту. Щоб обмежити повторні надсилання, форма тримає IP-адресу в пам’яті сервера й не записує її.',
        ],
        [
          'Скільки зберігаємо і як видалити',
          'Зберігаємо, доки ви не попросите видалити. Напишіть на team@btwstudio.dev або Telegram-боту, і ми видалимо ваше повідомлення та контакт із Telegram, пошти й сервера.',
        ],
      ],
      back: 'Повернутися на головну',
    },
    brief: {
      whatPh:
        'Наш клієнт має три клініки і хоче асистента на сайті, який записує на прийом і відповідає за прайсом.',
      sending: 'Надсилаємо…',
      sent: {
        title: 'Отримали. Ось що буде далі',
        items: [
          'Читаємо ваше повідомлення. Якщо щось незрозуміло, поставимо одне чи два запитання на залишений контакт.',
          'Протягом одного робочого дня ви отримаєте письмову пропозицію: обсяг, термін і ціна.',
          'Рішення за вами. Якщо не підійде, ви нам нічого не винні, навіть відповіді.',
        ],
        urgent: 'Терміново? Напишіть нам у Telegram',
        again: 'Надіслати ще одне повідомлення',
      },
      errors: {
        what: 'Розкажіть про задачу трохи докладніше.',
        reply: 'Залиште пошту або нік у Telegram, що починається з @, щоб ми могли відповісти.',
        rate: 'Забагато повідомлень із цієї адреси. Спробуйте за кілька хвилин.',
        down: 'Форма зараз не працює. Напишіть нам, будь ласка, у Telegram.',
        fail: 'Не вдалося надіслати. Спробуйте ще раз за хвилину.',
      },
    },
    bot: {
      hello:
        'Вітаю. Опишіть одним повідомленням, що вам потрібно. Можна вставити бриф або переслати сюди лист клієнта.',
      when: 'Зрозуміло. Одне запитання, щоб оцінка була точною: чи є дата, до якої це має бути готово? Оберіть варіант або напишіть дату.',
      whenMonth: 'Протягом місяця',
      whenQuarter: 'За один-три місяці',
      whenOpen: 'Дати ще немає',
      replyNoHandle:
        'Куди відповісти? У вашого акаунта немає публічного імені, тож напишіть пошту або нік у месенджері.',
      done: 'Дякуємо. Письмову оцінку з обсягом, терміном і ціною ви отримаєте протягом робочого дня.',
      textOnly: 'Поки що я читаю лише текст. Вставте бриф повідомленням.',
    },
    notFound: { title: 'Такої сторінки немає.', back: 'На головну' },
  },
} as const;

/** The studio's mail address. While it is empty, the page offers the form and Telegram only. */
export const MAIL = 'team@btwstudio.dev';

/** The bot that takes briefs in Telegram; the running bot's own name wins when it is known. */
export const BOT = 'btw_dev_bot';

export type Ui = (typeof ui)[Lang];

export function findProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
