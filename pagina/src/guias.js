/**
 * Guías para buscadores: /guias y /guias/<slug> (español), /en/guides y /en/guides/<slug> (inglés).
 * Páginas fijas, sin base de datos. Para añadir una guía: una entrada en GUIDES (es + en) y sus imágenes en public/img/guias/.
 * También salen de aquí /sitemap.xml y /robots.txt.
 */
export const SITE = "https://claude-presence.willig.workers.dev";
const REPO_URL = "https://github.com/xaowikuku-dev/claude-presence";
const DL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>`;

const U = {
  es: { base: "/guias", guides: "Guías", gh: "Código abierto en GitHub", dl: "Descargar gratis", dl2: "Descargar FreePresence", meta: "Windows 10 y 11 · Sin crear ningún bot", friends: "Así lo ven tus amigos", steps: "Paso a paso", faq: "Preguntas frecuentes", other: "Otras guías",
    h1: "Guías para tu perfil de Discord", lead: "Elige qué quieres mostrar y síguelo paso a paso.", desc: "Guías paso a paso para mostrar tu música, tus juegos, la letra de la canción o tu propio texto en tu perfil de Discord con FreePresence.",
    foot: "Proyecto independiente de la comunidad. No está afiliado a Discord, Apple, Roblox, Mojang, PreMiD ni Anthropic. Las marcas son de sus dueños.", home: "Inicio" },
  en: { base: "/en/guides", guides: "Guides", gh: "Open source on GitHub", dl: "Download for free", dl2: "Download FreePresence", meta: "Windows 10 and 11 · No bot to create", friends: "What your friends see", steps: "Step by step", faq: "Frequently asked questions", other: "Other guides",
    h1: "Guides for your Discord profile", lead: "Pick what you want to show and follow the steps.", desc: "Step-by-step guides to show your music, your games, song lyrics or your own text on your Discord profile with FreePresence.",
    foot: "Independent community project. Not affiliated with Discord, Apple, Roblox, Mojang, PreMiD or Anthropic. Trademarks belong to their owners.", home: "Home" },
};

const img = (n, l, w, h, alt) => `<img src="/img/guias/${n}-${l}.webp" width="${w}" height="${h}" alt="${alt}">`;
const act = (l, top, cover, name, lines, extra = "") => `<div class="card dc"><small>${U[l].friends}</small><div class="act"><i>${top}</i><div class="row">${cover}<div class="tx"><b>${name}</b>${lines.map((x) => `<p>${x}</p>`).join("")}${extra}</div></div></div></div>`;
const note = `<div class="cov">♪<img src="/img/apple-music.png" width="27" height="27" alt=""></div>`;
const logo = `<div class="cov"><img class="full" src="/img/freepresence.png" width="76" height="76" alt=""></div>`;

const INSTALL = {
  es: ["Instala FreePresence", "Descarga el instalador y ábrelo. Si Windows muestra un aviso, pulsa <b>«Más información» → «Ejecutar de todas formas»</b>."],
  en: ["Install FreePresence", "Download the installer and open it. If Windows shows a warning, click <b>“More info” → “Run anyway”</b>."],
};
const NOSHOW = {
  es: ["¿Por qué no sale en mi perfil?", "Usa la app de escritorio de Discord, no la del navegador. En los ajustes de Discord, en la parte de privacidad de la actividad, deja activado compartir tu actividad."],
  en: ["Why doesn’t it show on my profile?", "Use the Discord desktop app, not the browser version. In Discord’s settings, under activity privacy, keep activity sharing turned on."],
};

export const GUIDES = [
  {
    thumb: "plataformas",
    es: {
      slug: "apple-music-discord", title: "Cómo mostrar Apple Music en Discord", short: "Canción, artista y portada en tu perfil.",
      desc: "Muestra en tu perfil de Discord la canción, el artista y la portada de lo que suena en Apple Music. Gratis para Windows, en 4 pasos.",
      lead: "Con FreePresence, tu perfil muestra la canción, el artista y la portada de lo que suena en Apple Music en tu PC.",
      hero: act("es", "Escuchando Apple Music", note, "Luces de Neón", ["Artista de Ejemplo"], `<div class="bar">1:08<u></u>3:34</div>`),
      steps: [INSTALL.es, ["Abre Discord y Apple Music", "Usa la app de escritorio de Discord y la app de Apple Music para Windows."],
        ["Activa Apple Music", "En la pestaña <b>Música</b>, revisa que el interruptor de Apple Music esté en verde.", img("plataformas", "es", 1022, 428, "Pestaña Música de FreePresence con Apple Music activado")],
        ["Dale play", "La canción aparece sola en tu perfil y cambia cuando pasas a la siguiente.", img("sonando", "es", 1022, 352, "FreePresence mostrando la canción que suena en Apple Music")]],
      faq: [NOSHOW.es, ["¿Puedo mostrar también la letra?", `Sí. Mira la guía para <a href="/guias/letra-cancion-discord">mostrar la letra de la canción en Discord</a>.`],
        ["¿Funciona con Spotify o YouTube Music?", "Sí, y también con Deezer, TIDAL, Amazon Music y la música del navegador. Eliges cuáles se muestran."]],
      end: "Muestra tu música en Discord",
    },
    en: {
      slug: "apple-music-discord", title: "How to show Apple Music on Discord", short: "Song, artist and cover art on your profile.",
      desc: "Show the song, artist and cover art playing on Apple Music on your Discord profile. Free for Windows, in 4 steps.",
      lead: "With FreePresence, your profile shows the song, artist and cover art of what’s playing on Apple Music on your PC.",
      hero: act("en", "Listening to Apple Music", note, "Neon Lights", ["Sample Artist"], `<div class="bar">1:08<u></u>3:34</div>`),
      steps: [INSTALL.en, ["Open Discord and Apple Music", "Use the Discord desktop app and the Apple Music app for Windows."],
        ["Turn on Apple Music", "In the <b>Music</b> tab, check that the Apple Music switch is green.", img("plataformas", "en", 1022, 428, "FreePresence Music tab with Apple Music turned on")],
        ["Press play", "The song shows up on your profile by itself and changes when you skip to the next one.", img("sonando", "en", 1022, 352, "FreePresence showing the song playing on Apple Music")]],
      faq: [NOSHOW.en, ["Can I show the lyrics too?", `Yes. See the guide to <a href="/en/guides/song-lyrics-discord">show song lyrics on Discord</a>.`],
        ["Does it work with Spotify or YouTube Music?", "Yes, and also with Deezer, TIDAL, Amazon Music and music in your browser. You choose which ones show."]],
      end: "Show your music on Discord",
    },
  },
  {
    thumb: "letras",
    es: {
      slug: "letra-cancion-discord", title: "Cómo mostrar la letra de la canción en Discord", short: "La línea que suena, en vivo.",
      desc: "Haz que tu perfil de Discord muestre en vivo la línea de la canción que estás escuchando. Gratis para Windows, con Spotify, Apple Music y más.",
      lead: "FreePresence puede poner en tu perfil la línea de la canción que suena en ese momento, y la va cambiando sola.",
      hero: img("letra-discord", "es", 802, 404, "Perfil de Discord con la línea de la canción que suena"),
      steps: [INSTALL.es, ["Pon una canción", "Ábrela en Spotify, Apple Music, YouTube Music u otra app. La letra aparece en la pestaña <b>Letras</b>.", img("letras", "es", 900, 785, "Pestaña Letras de FreePresence con la letra sincronizada")],
        ["Activa la letra en Discord", "En la pestaña <b>Letras</b>, activa <b>«Mostrar letras»</b> y <b>«Letra en la presence de Discord»</b>.", img("ajustes-letras", "es", 802, 424, "Ajustes de letras con la opción Letra en la presence de Discord activada")]],
      faq: [["¿Por qué una canción no tiene letra?", "Las letras salen de LRCLIB, una base gratuita. Si la canción no está ahí o no está sincronizada, tu perfil muestra solo la canción."],
        ["¿Por qué la letra va un poco atrás?", "Discord limita cada cuánto se puede cambiar el perfil, así que la línea se actualiza como mucho cada 5 segundos."],
        ["¿Sale mientras juego?", "No. Con un juego abierto, tu perfil muestra el juego y la canción, sin la letra."], NOSHOW.es],
      end: "Pon la letra en tu perfil",
    },
    en: {
      slug: "song-lyrics-discord", title: "How to show song lyrics on Discord", short: "The current line, live.",
      desc: "Make your Discord profile show the line of the song you’re listening to, live. Free for Windows, with Spotify, Apple Music and more.",
      lead: "FreePresence can put the line that’s playing right now on your profile, and it changes by itself.",
      hero: img("letra-discord", "en", 802, 404, "Discord profile with the current line of the song"),
      steps: [INSTALL.en, ["Play a song", "Open it on Spotify, Apple Music, YouTube Music or another app. The lyrics appear in the <b>Lyrics</b> tab.", img("letras", "en", 900, 785, "FreePresence Lyrics tab with synced lyrics")],
        ["Turn on lyrics on Discord", "In the <b>Lyrics</b> tab, turn on <b>“Show lyrics”</b> and <b>“Lyrics in the Discord presence”</b>.", img("ajustes-letras", "en", 802, 424, "Lyrics settings with Lyrics in the Discord presence turned on")]],
      faq: [["Why does a song have no lyrics?", "Lyrics come from LRCLIB, a free database. If the song isn’t there or isn’t synced, your profile shows just the song."],
        ["Why are the lyrics slightly behind?", "Discord limits how often a profile can change, so the line updates every 5 seconds at most."],
        ["Do they show while I play?", "No. With a game open, your profile shows the game and the song, without the lyrics."], NOSHOW.en],
      end: "Put the lyrics on your profile",
    },
  },
  {
    thumb: "vista-roblox",
    es: {
      slug: "roblox-rich-presence-discord", title: "Rich presence para Roblox en Discord", short: "Que se vea a qué juegas, con tu música.",
      desc: "Muestra Roblox en tu perfil de Discord con su icono, el tiempo de la partida, tus horas y la música que suena. Gratis para Windows.",
      lead: "FreePresence detecta Roblox y muestra en una sola tarjeta el juego, cuánto llevas jugando y la canción que suena.",
      hero: img("vista-roblox", "es", 1022, 576, "Tarjeta de Discord: Jugando Roblox con la música que suena"),
      steps: [INSTALL.es, ["Activa los juegos", "En la pestaña <b>Juegos</b>, revisa que «Mostrar el juego abierto» esté en verde.", img("juegos", "es", 1022, 160, "Opción Mostrar el juego abierto activada en FreePresence")],
        ["Entra a Roblox", "Abre cualquier experiencia desde el Roblox de tu PC. Tu perfil cambia solo a «Jugando ROBLOX»."],
        ["Añade tus horas (opcional)", "En la misma pestaña, activa <b>«Mostrar horas totales del juego»</b>."]],
      faq: [["¿Muestra en qué experiencia estoy?", "No. Muestra Roblox como juego, no el nombre de la experiencia."],
        ["¿Hay que instalar algo dentro de Roblox?", "No. FreePresence no toca Roblox: solo mira qué programa está abierto en Windows."],
        ["¿Puedo quitar la música de la tarjeta?", "Sí, apaga «Mostrar la música mientras juego» en la pestaña Juegos."], NOSHOW.es],
      end: "Muestra Roblox en tu perfil",
    },
    en: {
      slug: "roblox-rich-presence-discord", title: "Roblox rich presence for Discord", short: "Show what you play, with your music.",
      desc: "Show Roblox on your Discord profile with its icon, session time, your hours and the music playing. Free for Windows.",
      lead: "FreePresence detects Roblox and shows the game, how long you’ve been playing and the current song in a single card.",
      hero: img("vista-roblox", "en", 1022, 576, "Discord card: Playing Roblox with the current song"),
      steps: [INSTALL.en, ["Turn on games", "In the <b>Games</b> tab, check that “Show the open game” is green.", img("juegos", "en", 1022, 160, "Show the open game turned on in FreePresence")],
        ["Join Roblox", "Open any experience with Roblox on your PC. Your profile changes to “Playing ROBLOX” by itself."],
        ["Add your hours (optional)", "In the same tab, turn on <b>“Show total game hours”</b>."]],
      faq: [["Does it show which experience I’m in?", "No. It shows Roblox as the game, not the name of the experience."],
        ["Do I need to install anything inside Roblox?", "No. FreePresence doesn’t touch Roblox: it only looks at which program is open on Windows."],
        ["Can I remove the music from the card?", "Yes, turn off “Show music while playing” in the Games tab."], NOSHOW.en],
      end: "Show Roblox on your profile",
    },
  },
  {
    thumb: "vista-minecraft",
    es: {
      slug: "minecraft-discord", title: "Cómo mostrar Minecraft en Discord", short: "El juego y tu música en la misma tarjeta.",
      desc: "Muestra Minecraft para Windows en tu perfil de Discord con su icono, el tiempo de la partida y la música que suena. También sirve para Java con tu propio texto.",
      lead: "FreePresence detecta Minecraft para Windows (Bedrock) y muestra el juego, el tiempo y la canción que suena en una sola tarjeta.",
      hero: img("vista-minecraft", "es", 1022, 576, "Tarjeta de Discord: Jugando Minecraft con la música que suena"),
      steps: [INSTALL.es, ["Activa los juegos", "En la pestaña <b>Juegos</b>, revisa que «Mostrar el juego abierto» esté en verde.", img("juegos", "es", 1022, 160, "Opción Mostrar el juego abierto activada en FreePresence")],
        ["Abre Minecraft para Windows", "Tu perfil cambia solo a «Jugando Minecraft» y vuelve a lo de antes cuando lo cierras."]],
      faq: [["¿Funciona con Minecraft Java?", `FreePresence todavía no detecta la edición Java por su cuenta. Mientras tanto puedes escribir «Minecraft Java» como <a href="/guias/texto-personalizado-discord">tu propio texto</a>, que se ve cuando no suena música.`],
        ["¿Se ve mi mundo o mi servidor?", "No. Solo se ve el nombre del juego, el tiempo y, si quieres, tu música y tus horas."],
        ["¿Necesito instalar un mod?", "No. FreePresence es una app aparte y no cambia nada de Minecraft."], NOSHOW.es],
      end: "Muestra Minecraft en tu perfil",
    },
    en: {
      slug: "minecraft-discord", title: "How to show Minecraft on Discord", short: "The game and your music in one card.",
      desc: "Show Minecraft for Windows on your Discord profile with its icon, session time and the music playing. Works for Java too, with your own text.",
      lead: "FreePresence detects Minecraft for Windows (Bedrock) and shows the game, the time and the current song in a single card.",
      hero: img("vista-minecraft", "en", 1022, 576, "Discord card: Playing Minecraft with the current song"),
      steps: [INSTALL.en, ["Turn on games", "In the <b>Games</b> tab, check that “Show the open game” is green.", img("juegos", "en", 1022, 160, "Show the open game turned on in FreePresence")],
        ["Open Minecraft for Windows", "Your profile changes to “Playing Minecraft” by itself and goes back when you close it."]],
      faq: [["Does it work with Minecraft Java?", `FreePresence doesn’t detect the Java edition by itself yet. Meanwhile, you can write “Minecraft Java” as <a href="/en/guides/custom-text-discord">your own text</a>, which shows when no music is playing.`],
        ["Can people see my world or server?", "No. They only see the game’s name, the time and, if you want, your music and hours."],
        ["Do I need a mod?", "No. FreePresence is a separate app and doesn’t change anything in Minecraft."], NOSHOW.en],
      end: "Show Minecraft on your profile",
    },
  },
  {
    thumb: "texto",
    es: {
      slug: "texto-personalizado-discord", title: "Cómo poner tu propio texto en tu perfil de Discord", short: "Escribe tus líneas y añade un botón.",
      desc: "Pon una actividad personalizada en tu perfil de Discord, con tus dos líneas, tu imagen y un botón con enlace. Gratis y sin crear un bot.",
      lead: "Escribe lo que quieras que diga tu actividad de Discord, cambia la imagen y añade un botón con tu enlace.",
      hero: act("es", "Jugando", logo, "FreePresence", ["Pasando el rato"], `<span class="abtn">Mi canal</span>`),
      steps: [INSTALL.es, ["Escribe tus líneas", "En la pestaña <b>Personalizar</b>, rellena el nombre de la actividad y las líneas 1 y 2.", img("texto", "es", 1022, 560, "Campos de texto propio en la pestaña Personalizar")],
        ["Haz que se vea siempre", "Apaga <b>«Ocultar si no hay nada que mostrar»</b>. Así tu texto sale cuando no hay juego ni música.", img("ocultar", "es", 1022, 172, "Opción Ocultar si no hay nada que mostrar")],
        ["Añade un botón (opcional)", "Escribe el texto y el enlace. Los demás lo ven en tu perfil; Discord no te lo muestra a ti.", img("boton", "es", 1022, 534, "Ajustes del botón del perfil en FreePresence")]],
      faq: [["¿Puedo cambiar «Jugando» por otra cosa?", "Sí, con «Tipo de actividad» en la misma pestaña."],
        ["¿Qué pasa si abro un juego?", "Tu perfil muestra el juego. Tu texto vuelve cuando lo cierras."], NOSHOW.es],
      end: "Escribe tu propio texto",
    },
    en: {
      slug: "custom-text-discord", title: "How to put your own text on your Discord profile", short: "Write your lines and add a button.",
      desc: "Set a custom activity on your Discord profile, with your two lines, your image and a button with a link. Free, with no bot to create.",
      lead: "Write what you want your Discord activity to say, change the image and add a button with your link.",
      hero: act("en", "Playing", logo, "FreePresence", ["Just hanging out"], `<span class="abtn">My channel</span>`),
      steps: [INSTALL.en, ["Write your lines", "In the <b>Customize</b> tab, fill in the activity name and lines 1 and 2.", img("texto", "en", 1022, 560, "Own text fields in the Customize tab")],
        ["Keep it always visible", "Turn off <b>“Hide when there’s nothing to show”</b>. Your text then shows when there’s no game or music.", img("ocultar", "en", 1022, 172, "Hide when there is nothing to show option")],
        ["Add a button (optional)", "Write its text and link. Other people see it on your profile; Discord doesn’t show it to you.", img("boton", "en", 1022, 534, "Profile button settings in FreePresence")]],
      faq: [["Can I change “Playing” to something else?", "Yes, with “Activity type” in the same tab."],
        ["What happens if I open a game?", "Your profile shows the game. Your text comes back when you close it."], NOSHOW.en],
      end: "Write your own text",
    },
  },
  {
    thumb: "sonando",
    es: {
      slug: "alternativa-premid", title: "Alternativa a PreMiD para Windows", short: "Qué hace cada una y cuál te conviene.",
      desc: "FreePresence y PreMiD comparadas: juegos, música de las apps de Windows, páginas web y texto propio en tu perfil de Discord.",
      lead: "PreMiD muestra las páginas web que visitas. FreePresence muestra tus juegos, la música de tus apps y tu propio texto. Según lo que busques, te conviene una u otra.",
      hero: act("es", "Escuchando Apple Music", note, "Luces de Neón", ["Artista de Ejemplo"], `<div class="bar">1:08<u></u>3:34</div>`),
      table: ["En qué se diferencian", ["", "FreePresence", "PreMiD"], [["Qué es", "App para Windows 10 y 11", "Extensión de navegador"], ["Se centra en", "Juegos y música de tu PC", "Páginas web"], ["Música", "Spotify, Apple Music, Deezer, TIDAL y otras apps, y el navegador", "Webs de música compatibles"], ["Letra de la canción en el perfil", "Sí", "Depende de cada web"], ["Texto y botón propios", "Sí", "Depende de cada web"], ["Precio", "Gratis y de código abierto", "Gratis y de código abierto"]]],
      stepsTitle: "Cómo empezar con FreePresence",
      steps: [INSTALL.es, ["Abre Discord", "Usa la app de escritorio. No hace falta vincular nada ni crear un bot."], ["Pon música o abre un juego", "Tu perfil cambia solo. En la pestaña <b>Música</b> eliges qué apps se muestran.", img("plataformas", "es", 1022, 428, "Lista de plataformas de música en FreePresence")]],
      faq: [["¿Cuándo me conviene PreMiD?", "Si quieres mostrar la página web en la que estás, como una serie o un video de un sitio concreto. FreePresence no muestra páginas."],
        ["¿Puedo usar las dos?", "Sí, pero la música que suena en el navegador puede salir dos veces. Para evitarlo, apaga «Navegador» en la pestaña Música."], NOSHOW.es],
      end: "Prueba FreePresence",
    },
    en: {
      slug: "premid-alternative", title: "PreMiD alternative for Windows", short: "What each one does and which suits you.",
      desc: "FreePresence and PreMiD compared: games, music from Windows apps, websites and your own text on your Discord profile.",
      lead: "PreMiD shows the websites you visit. FreePresence shows your games, the music from your apps and your own text. Which one suits you depends on what you want.",
      hero: act("en", "Listening to Apple Music", note, "Neon Lights", ["Sample Artist"], `<div class="bar">1:08<u></u>3:34</div>`),
      table: ["How they differ", ["", "FreePresence", "PreMiD"], [["What it is", "App for Windows 10 and 11", "Browser extension"], ["Focuses on", "Games and music on your PC", "Websites"], ["Music", "Spotify, Apple Music, Deezer, TIDAL and other apps, plus the browser", "Supported music websites"], ["Song lyrics on your profile", "Yes", "Depends on the website"], ["Your own text and button", "Yes", "Depends on the website"], ["Price", "Free and open source", "Free and open source"]]],
      stepsTitle: "Getting started with FreePresence",
      steps: [INSTALL.en, ["Open Discord", "Use the desktop app. There’s nothing to link and no bot to create."], ["Play music or open a game", "Your profile changes by itself. In the <b>Music</b> tab you choose which apps show.", img("plataformas", "en", 1022, 428, "List of music platforms in FreePresence")]],
      faq: [["When is PreMiD the better choice?", "If you want to show the website you’re on, like a show or a video on a specific site. FreePresence doesn’t show websites."],
        ["Can I use both?", "Yes, but music playing in the browser may show twice. To avoid it, turn off “Browser” in the Music tab."], NOSHOW.en],
      end: "Try FreePresence",
    },
  },
];

const CSS = `:root{--bg:#141416;--panel:#1b1b1e;--panel2:#222226;--line:#2d2d32;--line2:#3a3a40;--txt:#ececef;--mut:#9a9aa3;--main:#a1a1aa;--accent:#e08a5f}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--txt);font:15px/1.5 "Segoe UI",system-ui,-apple-system,sans-serif;min-height:100vh}
a{color:inherit}img{max-width:100%;height:auto}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.wrap{max-width:900px;margin:0 auto;padding:28px 22px 60px}
header{display:flex;align-items:center;gap:10px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px;text-decoration:none}.brand img{width:32px;height:32px;border-radius:22.5%}
.hr{margin-left:auto;display:flex;gap:8px;align-items:center}
.pill{font-weight:600;font-size:13px;color:var(--mut);text-decoration:none;padding:7px 13px;border:1px solid var(--line2);border-radius:10px}
.pill:hover{color:var(--txt);border-color:var(--main)}.pill.on{color:var(--txt)}
.lang{display:flex;border:1px solid var(--line2);border-radius:10px;overflow:hidden}
.lang a{color:var(--mut);font-weight:600;font-size:13px;padding:7px 11px;text-decoration:none}.lang a[aria-current]{background:var(--panel2);color:var(--txt)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:16px}
.crumb{color:var(--mut);font-size:13px;margin-top:34px}.crumb b{color:var(--txt);font-weight:600}
.top{display:grid;grid-template-columns:1fr 350px;gap:36px;align-items:center;margin-top:14px}
h1{font-size:38px;line-height:1.14;letter-spacing:-.5px;text-wrap:balance}
.lead{color:var(--mut);font-size:16.5px;margin-top:12px}
.btn{display:inline-flex;align-items:center;gap:10px;margin-top:22px;padding:15px 30px;border-radius:14px;background:var(--accent);color:#141416;font-weight:700;font-size:16px;text-decoration:none;transition:transform .15s,box-shadow .2s}
.btn:hover{transform:translateY(-2px);box-shadow:0 10px 30px rgba(224,138,95,.25)}.btn svg{width:18px;height:18px}
.meta{margin-top:12px;color:var(--mut);font-size:13px}
.top>img{display:block;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.45)}
.dc{padding:18px;box-shadow:0 18px 50px rgba(0,0,0,.45)}.dc small{color:var(--mut);font-size:12px;display:block;margin-bottom:10px}
.act{background:#111214;border:1px solid var(--line);border-radius:12px;padding:14px}.act i{font-style:normal;font-size:11.5px;font-weight:700;color:#b5bac1;display:block;margin-bottom:10px}
.row{display:flex;gap:13px;align-items:center}.tx{flex:1;min-width:0}.row b{font-size:15px}.row p{font-size:13px;color:#c9cbd1}
.cov{position:relative;width:76px;height:76px;border-radius:9px;background:linear-gradient(135deg,#a94be0,#8f2465);display:grid;place-items:center;font-size:34px;flex:none}
.cov img{position:absolute;right:-6px;bottom:-6px;width:27px;border-radius:7px;border:2px solid #111214}.cov .full{inset:0;width:76px;height:76px;border:0;border-radius:9px}
.bar{display:flex;align-items:center;gap:7px;font-size:11px;color:#c9cbd1;margin-top:7px}.bar u{flex:1;height:4px;border-radius:4px;background:linear-gradient(90deg,#fff 32%,#4a4b52 32%)}
.abtn{display:block;margin-top:8px;padding:5px;border-radius:6px;background:#3a3b42;text-align:center;font-size:12.5px;font-weight:600}
h2{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:34px 0 10px}
ol{list-style:none}
.step{display:grid;grid-template-columns:34px 1fr 340px;gap:16px;padding:20px;align-items:start;margin-bottom:12px}
.step.solo{grid-template-columns:34px 1fr}
.n{width:34px;height:34px;border-radius:50%;background:color-mix(in srgb,var(--accent) 16%,var(--panel));color:var(--accent);font-weight:700;display:grid;place-items:center}
h3{font-size:16.5px;margin-bottom:4px}.step h3{padding-top:4px}.step p,.faq p{color:var(--mut);font-size:14px}.step p b{color:var(--txt)}
.step img{display:block;border-radius:12px;border:1px solid var(--line2)}
.faq{padding:16px 18px;margin-bottom:10px}.faq a{color:var(--txt)}
.tw{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:12px 18px;border-bottom:1px solid var(--line);vertical-align:top}tr:last-child>*{border-bottom:0}thead th{font-size:15px}tbody th{color:var(--mut);font-weight:600}td:last-child{color:var(--mut)}
.end{text-align:center;padding:30px;margin-top:30px}.end p{font-size:22px;font-weight:700}.end .btn{margin-top:16px}
.gs{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:28px}
.g{overflow:hidden;text-decoration:none;display:block;transition:border-color .15s}.g:hover,.rel a:hover{border-color:var(--main)}
.g img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;object-position:left top;border-bottom:1px solid var(--line)}
.g div{padding:14px 16px 18px}.g h2{all:unset;display:block;font-weight:700;font-size:15.5px;line-height:1.3}.g p{color:var(--mut);font-size:13px;margin-top:5px}
.rel{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.rel a{padding:14px 16px;text-decoration:none;font-weight:600;font-size:14px}
footer{margin-top:40px;text-align:center;color:var(--mut);font-size:12.5px;line-height:1.7}
@media(max-width:680px){.wrap{padding:20px 16px 40px}.pill.gh{display:none}.top{grid-template-columns:1fr;gap:26px}h1{font-size:30px}.step{grid-template-columns:34px 1fr}.step img{grid-column:1/-1}.rel,.gs{grid-template-columns:1fr}th,td{padding:11px 12px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;

const url = (l, slug) => U[l].base + (slug ? "/" + slug : "");
const attr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function shell(l, g, title, desc, image, body) {
  const t = U[l], self = SITE + url(l, g && g[l].slug), es = SITE + url("es", g && g.es.slug), en = SITE + url("en", g && g.en.slug);
  const crumbs = [[t.home, SITE + "/"], [t.guides, SITE + t.base], ...(g ? [[g[l].title, self]] : [])];
  const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) };
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · FreePresence</title>
<meta name="description" content="${attr(desc)}">
<link rel="canonical" href="${self}">
<link rel="alternate" hreflang="es" href="${es}">
<link rel="alternate" hreflang="en" href="${en}">
<link rel="alternate" hreflang="x-default" href="${en}">
<meta property="og:type" content="${g ? "article" : "website"}">
<meta property="og:site_name" content="FreePresence">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:url" content="${self}">
<meta property="og:image" content="${SITE}/img/guias/${image}-${l}.webp">
<link rel="icon" type="image/png" href="/img/icono.png">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div class="wrap">
<header><a class="brand" href="/"><img src="/img/icono.png" width="32" height="32" alt="">FreePresence</a>
<nav class="hr"><a class="pill on" href="${t.base}">${t.guides}</a><a class="pill gh" href="${REPO_URL}" target="_blank" rel="noopener">${t.gh}</a><div class="lang"><a href="${es}" hreflang="es"${l === "es" ? ' aria-current="true"' : ""}>ES</a><a href="${en}" hreflang="en"${l === "en" ? ' aria-current="true"' : ""}>EN</a></div></nav></header>
<main>${body}</main>
<footer>${t.foot}</footer>
</div>
</body>
</html>`;
}

function guide(l, g) {
  const t = U[l], d = g[l], btn = (x) => `<a class="btn" href="/descargar" rel="nofollow">${DL}${x}</a>`;
  const i = GUIDES.indexOf(g), others = [1, 2, 3].map((k) => GUIDES[(i + k) % GUIDES.length]);
  const table = d.table ? `<h2>${d.table[0]}</h2><div class="card tw"><table><thead><tr>${d.table[1].map((x) => (x ? `<th scope="col">${x}</th>` : "<td></td>")).join("")}</tr></thead><tbody>${d.table[2].map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join("")}</tbody></table></div>` : "";
  return shell(l, g, d.title, d.desc, g.thumb, `
<p class="crumb"><a href="${t.base}">${t.guides}</a> / <b>${d.title}</b></p>
<div class="top"><div><h1>${d.title}</h1><p class="lead">${d.lead}</p>${btn(t.dl)}<p class="meta">${t.meta}</p></div>${d.hero}</div>
${table}
<h2>${d.stepsTitle || t.steps}</h2>
<ol>${d.steps.map(([h, p, im], n) => `<li class="card step${im ? "" : " solo"}"><span class="n" aria-hidden="true">${n + 1}</span><div><h3>${h}</h3><p>${p}</p></div>${im ? im.replace("<img ", '<img loading="lazy" ') : ""}</li>`).join("\n")}</ol>
<h2>${t.faq}</h2>
${d.faq.map(([q, a]) => `<div class="card faq"><h3>${q}</h3><p>${a}</p></div>`).join("\n")}
<div class="card end"><p>${d.end}</p>${btn(t.dl2)}</div>
<h2>${t.other}</h2>
<div class="rel">${others.map((o) => `<a class="card" href="${url(l, o[l].slug)}">${o[l].title}</a>`).join("")}</div>`);
}

function index(l) {
  const t = U[l];
  return shell(l, null, t.h1, t.desc, "letras", `
<p class="crumb"><b>${t.guides}</b></p><h1 style="margin-top:12px">${t.h1}</h1><p class="lead">${t.lead}</p>
<div class="gs">${GUIDES.map((g) => `<a class="card g" href="${url(l, g[l].slug)}"><img src="/img/guias/${g.thumb}-${l}.webp" width="275" height="155" alt=""><div><h2>${g[l].title}</h2><p>${g[l].short}</p></div></a>`).join("\n")}</div>`);
}

function sitemap() {
  const pair = (es, en) => [es, en].map((u) => `<url><loc>${SITE}${u}</loc><xhtml:link rel="alternate" hreflang="es" href="${SITE}${es}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${en}"/></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${SITE}/</loc></url>
${pair(url("es"), url("en"))}
${GUIDES.map((g) => pair(url("es", g.es.slug), url("en", g.en.slug))).join("\n")}
</urlset>`;
}

/** Enlaces a las guías para la portada (es y en; la portada enseña los del idioma activo). */
export const homeLinks = () => ["es", "en"].map((l) => `<div class="feats guias" data-gl="${l}"${l === "en" ? " hidden" : ""}>${GUIDES.map((g) => `<a class="card feat" href="${url(l, g[l].slug)}"><b>${g[l].title}</b>${g[l].short}</a>`).join("")}</div>`).join("\n  ");

/** Respuesta de guías, sitemap o robots; null si la ruta no es de aquí. */
export function guides(pathname) {
  const send = (body, type) => new Response(body, { headers: { "content-type": `${type}; charset=utf-8`, "cache-control": "max-age=300" } });
  if (pathname === "/sitemap.xml") return send(sitemap(), "application/xml");
  if (pathname === "/robots.txt") return send(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, "text/plain");
  const m = /^(\/guias|\/en\/guides)(?:\/([a-z0-9-]+))?(\/?)$/.exec(pathname);
  if (!m) return null;
  const l = m[1] === "/guias" ? "es" : "en";
  if (m[3]) return new Response(null, { status: 301, headers: { location: url(l, m[2]) } });
  if (!m[2]) return send(index(l), "text/html");
  const g = GUIDES.find((x) => x[l].slug === m[2]);
  return g ? send(guide(l, g), "text/html") : null;
}
