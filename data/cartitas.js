/* ============================================================
   NUESTRAS CARTITAS  (el orden de esta lista = el orden en la página)

   Para agregar una cartita nueva: copia el último bloque { ... } de abajo,
   pégalo al final (con una coma después del bloque anterior) y cambia el texto.

   Campos:
     emoji      el icono de la cartita
     title      el título que se ve en la carta
     sign       la firma al final
     text       el mensaje (puedes dejar líneas en blanco para separar párrafos)
     unlockAt   (opcional) fecha 'AAAA-MM-DD': antes de ese día se ve con candado 🔒
                — ideal para dejar una sorpresa lista, ej. para su cumpleaños.
     fecha      (opcional) 'AAAA-MM-DD' = el día en que la escribiste. Se muestra en la cartita
                («Escrita el 26 de noviembre de 2026») y poco a poco se vuelve un diario de ustedes.
                Si no la pones, simplemente no se muestra fecha (las cartas viejas no la tienen).
                Si la cartita es programada (unlockAt) y no tiene fecha, dice «Para el <día de apertura>».
     acrostico  (opcional) true = al terminar resalta la 1ª letra de cada párrafo
     headEmoji  (opcional) emoji distinto para la parte de arriba de la carta
     grupo      (opcional) "cuando" = es una carta «Ábrela cuando…». Sale con su etiqueta y en el filtro
                «Ábrela cuando…» de la sección Cartitas. Escribe el título completo, ej. "Ábrela cuando me extrañes".
     flag       (opcional) nombre de un trofeo que se gana al abrirla (solo para cartas especiales)
   ============================================================ */
window.ZULY_LETTERS = [
  {
    emoji: "💌", title: "Para mi Zuleyka", sign: "Te amo 💕", headEmoji: "💗",
    text: `Zuleyka, cada vez que entres aquí quiero que sientas lo mismo que siento yo cuando pienso en ti: que existe un lugar, en medio de todo internet, que es solo nuestro. Aquí guardé las canciones que nos representan, las que suenan a nosotros. No importa cuántas veces vuelvas, este rincón te va a estar esperando, con la misma ternura de la primera vez. Gracias por ser mi persona favorita. Te amo.`
  },
  {
    emoji: "💝", title: "Otra cartita para ti", sign: "Tuyo siempre 💞",
    text: `Zuleyka, esta es mi segunda cartita, la que escribí solo porque contigo nunca me alcanza una sola. Cada canción que sumo aquí es un pedacito de nosotros, un recuerdo, una tarde, una sonrisa tuya que no quiero olvidar. Quiero seguir llenando este rincón de cosas bonitas, hasta que un día lo veas completo y sepas todo lo que significas para mí. Mientras tanto, sigue tocando cada corazón, cada canción, cada palabra: todas están puestas aquí a propósito, pensando en ti. Eres mi persona favorita, hoy y siempre.`
  },
  {
    emoji: "💖", title: "Una cartita más", sign: "Con todo mi corazón, Mi Zuly 💖",
    text: `Mi Zuly, ya van tres cartitas y sigo sin quedarme sin cosas que decirte. Cada canción nueva que aparece aquí es una tarde pensando en ti, buscando y llenando nuestra página de nuestras canciones. Quiero que este rincón crezca contigo, que cada vez que vuelvas encuentres algo nuevo, una canción, una palabra, un corazón escondido, todo pensado para ti. Gracias por dejarme amarte así, de a poquitos y de a montones al mismo tiempo. Eres mi persona, mi lugar favorito, mi Zuly.`
  },
  {
    emoji: "💗", title: "Lo pequeño de cada día", sign: "Te amo, Mi Zuly 💗",
    text: `Mi Zuly, esta carta es distinta a las demás porque no quiero hablarte de algo grande, sino de lo pequeño: de cómo me haces sonreír por un mensaje tuyo en medio del día, de cómo extraño hasta las cosas más simples cuando no estás cerca. A veces el amor no se trata de gestos enormes, sino de querer estar en lo cotidiano contigo, en lo normal, en lo de todos los días. Eso es lo que quiero contigo: una vida entera hecha de días comunes que se sienten especiales solo porque tú estás en ellos. Te amo, mi Zuly.`
  },
  {
    emoji: "🫶", title: "Mi lugar tranquilo", sign: "Te amo tanto, Mi Zuly 🫶",
    text: `Mi Zuly, quería decirte que contigo aprendí que el amor también puede sentirse como calma, no solo como emoción. Como llegar a un lugar seguro después de un día difícil. Eso eres tú para mí: mi lugar tranquilo en medio de todo. Gracias por ser ese refugio, sin siquiera proponértelo. Eres mi alma gemela, mi refugio, el lugar donde siempre deseo estar. Te amo tanto, mi Zuly.`
  },
  {
    emoji: "💘", title: "Una carta para el futuro", sign: "Te amo, Mi Zuly 💘",
    text: `Mi Zuly, te escribo esto imaginando el día en que por fin pueda llamarte mi esposa. Sé que ese día vas a estar más hermosa que nunca, y yo voy a estar ahí, nervioso pero seguro de una sola cosa: que fuiste la decisión correcta desde el primer día. Cuando leas esto en ese futuro, quiero que sepas que te elegí antes de tener anillo, antes de tener fecha, te elegí desde el 30 de septiembre del 2015, y te voy a seguir eligiendo toda la vida.`
  },
  {
    emoji: "🌙", title: "Cuando te extraño", sign: "Te amo con locura, Mi Zuly 🌙",
    text: `Mi Zuly, quería decirte que hay días en los que simplemente te extraño de una manera que no sé explicar bien. No es solo no verte, es extrañar tu voz en tiempo real, tu risa cerca, la forma en que el día se siente distinto cuando sé que en algún momento voy a hablar contigo. Extraño los silencios cómodos, extraño hasta las cosas más simples: verte de reojo, sentir que estás ahí. Ojalá pudiera guardar ese sentimiento y dártelo entero cada vez que no estás cerca.`
  },
  {
    emoji: "🤝", title: "Nuestro equipo", sign: "Te amo, Mi Zuly 🤝",
    text: `Mi Zuly, últimamente pienso en lo buen equipo que hacemos. No solo como pareja, sino como cómplices: cuando algo sale mal, sé que puedo contar contigo, y espero que tú sientas lo mismo conmigo. Contigo aprendí que el amor también es tener a alguien de tu lado en las decisiones difíciles, en los planes locos, en los días donde todo se siente cuesta arriba. Gracias por ser mi compañera de equipo en esta vida. Te amo, mi Zuly.`
  },
  {
    emoji: "📜", title: "Nuestro tratado de paz", sign: "Te amo, Mi Zuly 📜",
    text: `Mi Zuly, quiero proponerte un tratado de paz oficial (con sello de corazón incluido). Primer artículo: prometemos hablar antes de dejar que un mal día se convierta en una pelea. Segundo artículo: ningún silencio dura más de lo necesario para pensar, nunca para castigar. Tercer artículo: preferimos resolver las cosas abrazados que separados. Firmado por mí, con toda la intención de cumplirlo. Solo falta tu firma.`
  },
  {
    emoji: "🔐", title: "Nuestra confianza", sign: "Te amo, Mi Zuly 🔐",
    text: `Mi Zuly, quiero agradecerte por la confianza que hemos construido. Por dejarme ver tus días buenos y malos sin esconderte, por confiar en mí incluso cuando es difícil. Contigo aprendí que el amor real no necesita esconder nada, y que la confianza se construye despacio, con cada pequeño gesto honesto. Gracias por confiar en mí, siempre voy a cuidar eso. Te amo, mi Zuly.`
  },
  {
    emoji: "🌱", title: "Crecer juntos", sign: "Te amo, Mi Zuly 🌱",
    text: `Mi Zuly, me encanta pensar en cómo hemos ido creciendo juntos con los años. No somos los mismos de cuando empezamos, y eso me parece hermoso: hemos madurado, aprendido, cambiado, pero siempre eligiéndonos en el camino. Quiero seguir viéndote crecer, y que tú también me veas crecer a mí, juntos, sin prisa, pero sin detenernos. Te amo, mi Zuly.`
  },
  {
    emoji: "🌌", title: "Una vida sin ti", sign: "Te amo, Mi Zuly 🌌",
    text: `Mi Zuly, a veces intento imaginar cómo sería mi vida si nunca te hubiera conocido, y sinceramente no logro imaginarla bien. Siento que tú le diste forma a muchas cosas importantes en mí. No quiero ni pensar en esa versión de mi vida sin ti, prefiero quedarme en esta, la real, la que elegí contigo desde el 30 de septiembre del 2015. Te amo, mi Zuly.`
  },
  {
    emoji: "🕊️", title: "Nuestro compromiso", sign: "Te amo, Mi Zuly 🕊️",
    text: `Mi Zuly, quiero que esto sea una especie de pacto entre nosotros: que discutamos las veces que sea necesario, pero que jamás dejemos de escucharnos. Que las diferencias no nos alejen, sino que nos enseñen a entendernos mejor. Prometo poner de mi parte siempre, con paciencia y con ganas de construir, no de destruir. Ese es mi compromiso contigo, hoy y en cada día que sigamos eligiéndonos. Te amo, mi Zuly.`
  },
  {
    emoji: "💬", title: "Hablar a tiempo", sign: "Te amo, Mi Zuly 💬",
    text: `Mi Zuly, si hay algo que quiero prometerte es esto: comunicarme contigo, siempre, incluso cuando sea incómodo. Prefiero mil conversaciones difíciles que un solo malentendido callado. Quiero que hagamos un pacto: decirnos las cosas a tiempo, sin dejar que se acumulen, sin dejar que el orgullo hable más fuerte que el amor que nos tenemos. Te amo, mi Zuly.`
  },
  {
    emoji: "🎉", title: "Felices 131 meses", sign: "Mi muñeca Zuly 🎉",
    text: `Mi Zuly, Felices 131 meses juntos. A pesar de ya tener más de 10 años nuestro amor, para mí siempre han sido meses: cada uno con su propia historia, sus propios recuerdos, sus propias razones para seguir aquí. Han sido 131 meses de reírnos, de discutir y reconciliarnos, de crecer juntos sin darnos cuenta. Quiero recordarte que eres el gran amor de mi vida. Y hoy te amo más que ayer y antes de ayer.`
  },
  {
    emoji: "💎", title: "Te elijo", sign: "Eres el gran amor de mi vida, mi Zuly 💎",
    text: `Mi Zuly, el amor bonito de las películas dura un instante, pero el amor real se elige todos los días, incluso cuando no estás inspirado, incluso cuando el día fue largo y solo quieres dormir. Y aun en esos días, sigo eligiéndote. No porque tenga que hacerlo, sino porque quiero, porque realmente te amo. Esa es la diferencia, y esa es mi promesa: seguirte eligiendo, sin excusas, sin dudas. Te amo.`
  },
  {
    emoji: "✨", title: "La magia no soy yo, eres tú", sign: "Eres el gran amor de mi vida, mi Zuly ✨",
    text: `Mi Zuly, hace poco me dijiste que te hablo con "ojos de amor", pero la realidad es que te hablo con la verdad. No necesito magia para hacerte sentir bien, solo necesito recordarte la gran mujer que eres: inteligente, hermosa, capaz y de un corazón gigante. El mundo a veces pesa, pero quiero que este espacio sea siempre tu recordatorio de que aquí estás a salvo y de que tu valor es inmenso. Te voy a prestar mis ojos todos los días hasta que los tuyos sanen y puedas verte tan increíble como yo te veo. Jamás dudes de ti. Y si algún día lo haces, ven a leer esto. Yo siempre estaré aquí para recordártelo.`
  },
  {
    emoji: "💓", title: "Mi Licenciada hermosa 💓", sign: "Eres mi persona favorita, mi Zuly 💓",
    text: `Mi Zuly. Quiero que en el momento que leas esta cartita tengas la certeza absoluta de que el amor que siento por ti está más vivo, firme y encendido que nunca, porque tú sigues siendo mi princesa, mi tranquilidad y el único lugar donde mi corazón encuentra paz. Hace poco escuchar cuánto extrañas mis palabras no solo me llegó al alma, sino que me recordó lo profundamente afortunado que soy por tener a una mujer tan maravillosa a mi lado; por eso hoy no solo quiero decirte que te amo, sino hacerte sentir la mujer más consentida, cuidada y protegida del mundo. Eres lo más bonito que me ha pasado, mi Zuly, y mientras yo respire jamás te va a faltar mi cariño, mi afecto, mi compañía y la certeza de que mi lugar es y siempre será a tu lado.`
  },
  {
    emoji: "😂", title: "Nuestras risas", sign: "Te amo, mi Zuly 😂",
    text: `Mi Zuly, de las cosas que más amo de nosotros es lo mucho que nos reímos juntos, incluso de tonterías que a nadie más le harían gracia. Contigo hasta los días aburridos se vuelven divertidos. Gracias por ser mi persona favorita para reír, para hacer chistes malos, y para no tomarnos tan en serio cuando no hace falta. Si leíste esta cartita debes decirme la palabra Aguacate.`
  },
  {
    emoji: "🏠", title: "Tu Refugio conmigo", sign: "Te amo, mi Zuly 🏠", acrostico: true,
    text: `Caminas cargando con demasiado peso sobre los hombros, entre jornadas agotadoras y presiones que no te corresponden. Te veo intentar sostenerlo todo en silencio y entiendo perfecto lo cansado que resulta.

A veces solo necesitas quitarte la armadura, soltar el estrés acumulado y recordar que no tienes que poder con todo todo el tiempo. Está bien hacer una pausa y dejarte cuidar.

Sabes bien que conmigo no hay juicios ni exámenes que aprobar; aquí no tienes que rendirle cuentas a nadie. Puedes ser tú misma en tu versión más tranquila y honesta.

Aquí adentro, en este espacio que es solo nuestro, únicamente existe la calma y un abrazo firme esperándote. Te amo, mi vida; déjame ser tu lugar seguro hoy.`
  },
  {
    emoji: "🔤", title: "T · E · A · M · O", sign: "Te amo cada día más, mi Zuly 💗", acrostico: true,
    text: `Te dejo estas letras para recordarte que, sin importar cuán caótico se ponga el mundo allá afuera, mi rincón favorito siempre es estar contigo. Eres ese pensamiento bonito que me arregla el día.

Eres de las pocas personas que logran calmar mi vida entera con solo una mirada o un abrazo apretado. Tienes esa magia sutil de hacer que los momentos más pesados se sientan livianos.

A veces la rutina y el estrés nos enredan, pero lo nuestro es real, lindo y seguro; no necesita demostrarle nada a nadie. Lo que construimos juntos es puro refugio.

Me encantas en todas tus formas, incluso cuando estás agotada o abrumada por el día. No hay una sola versión de ti que no ame cuidar y admirar con todo mi ser.

Ojalá esta página hecha con tanto amor te regale un respiro y esa sonrisita que me enamora. Recuerda siempre lo valiosa que eres; aquí estoy para ti, hoy y siempre.`
  },
  {
    emoji: "💋", title: "Un beso tuyo", sign: "Te amo, mi Zuly 💋", acrostico: true,
    text: `Busco siempre el momento exacto para decirte lo orgulloso que estoy de ti y de todo lo que logras como la gran enfermera y mujer que eres.

En cada paso que das, demuestras una dedicación y esfuerzo increíble. Pero recuerda que también mereces que te cuiden con esa misma entrega.

Solo quiero que sepas que mis brazos siempre estarán abiertos para que descanses, sin prisas y sin presiones de nada, solo para ti.

Ojalá pudieras verte a través de mis ojos, aunque sea un segundo, para que entiendas la absoluta perfección que yo veo todos los días.`
  },
  {
    emoji: "☮️", title: "Mi paz interior", sign: "Te amo más que ayer y con locura, mi Zuly ☮️", acrostico: true,
    text: `Para mí no hay mejor momento en todo el día que ese instante en el que por fin coincidimos, nos abrazamos y todo el ruido de afuera desaparece por completo.

A veces el trabajo o la rutina nos dejan sin energía, pero me basta con sentirte o recostarme a tu lado para recargar el alma y sentir que todo el esfuerzo vale la pena.

Zuleyka, eres mi tranquilidad absoluta en medio de todo el caos. Muchas gracias por ser mi refugio, mi cable a tierra y mi persona favorita en el universo entero.`
  },
  {
    emoji: "🤍", title: "Aquí estoy para ti", sign: "Te amo con todo mi corazón, mi Zuly 🤍",
    text: `Mi amor, mi Zuly.

Te escribo estas líneas simplemente porque quería que leyeras algo bonito, sin prisas ni presiones, solo para recordarte lo mucho que te amo y lo orgulloso que estoy de la mujer y enfermera que eres.

Sé que estos días han sido agotadores, que a veces la mente y el cuerpo se sienten al límite por tanto trabajo, por la rutina y por cargar con pesos que no te corresponden. Pero quiero que nunca se te olvide que, detrás de todo ese cansancio, hay una persona valiente, increíblemente fuerte y con un corazón noble que admiro todos los días.

Cuando sientas que el mundo afuera se vuelve demasiado pesado o caótico, quiero que recuerdes que aquí tienes mi abrazo, mi escucha y mi tranquilidad.

Conmigo no tienes que demostrarle nada a nadie ni hacer ningún esfuerzo; puedes quitarte la armadura, descansar y simplemente ser tú. Para mí eres perfecta exactamente como eres. Gracias por tu lealtad, por tu amor sincero y por seguir caminando a mi lado.

Aquí estoy y estaré siempre para sostenerte la mano, cuidarte y ser tu refugio en cualquier momento.`
  },
  {
    emoji: "🎂", title: "Para tu día, mi Zuly", sign: "Tu Joshua 💞",
    fecha: "2026-11-26",
    unlockAt: "2026-11-30",
    text: `Mi Zuly,

Hoy cumples un año más y lo primero que pienso es lo fuerte que es nuestro amor y lo mucho que queremos estar en el mismo camino.

Hay algo que casi nunca te digo y que hoy quiero que sepas: te admiro mucho y estoy muy orgulloso de ti.

Me acuerdo de la vez que comimos helado en el shopping y me embarraste la nariz, y todavía me hace reír con tus ocurrencias.

Para este año nuevo te deseo que tus sueños se vuelvan realidad, que tu corazón sane y que Dios te bendiga en cada paso que vayas a dar. Todo estará bien. Y yo voy a estar ahí, apoyándote, dándote mis dos manos, ayudándote en lo que necesites y sobre todo estando contigo.

Feliz cumpleaños, mi amor. Gracias por ser mi persona favorita.

Te amo y te amaré para más allá de un por siempre siempre.`
  },
  {
    emoji: "💍", title: "Mi primera carta como tu prometido", sign: "Te amo, mi Zuly 💍",
    fecha: "2026-12-01",
    flag: "prometida",
    text: `Mi Prometida.

Debo reconocer que aún me da nervios, pero de esos bonitos.

Aún recuerdo con exactitud, y como si fuera un sueño, aquella noche del 28 de noviembre en que te pedí que te cases conmigo. Guardaré ese momento hasta el final de mi tiempo. Lo atesoraré mucho.

Mi Prometida, deseo que nuestra relación sea de un gran equipo, de grandes cómplices y de un gran amor único, donde estemos solos los dos, como siempre lo fuimos. Estoy tan feliz de haber tomado el siguiente paso contigo.

Admito también que deseo que nuestro amor crezca más, que sea más intenso, que sea un poquito diferente, pero a mejor.

Le pido a Dios que bendiga mucho nuestra relación.

Te amo, mi Zuly.`
  },
  {
    emoji: "🥺", title: "Ábrela cuando me extrañes", sign: "Tu Joshua 💞",
    fecha: "2026-12-01",
    grupo: "cuando",
    text: `Mi Zuly.

Si estás leyendo esto es porque me extrañas, y debes saber que yo también te extraño, probablemente en este mismo momento.

Cuando no estoy a tu lado, miro nuestras fotos y no dejo de pensar en cuánto te amo.

Cierra los ojos un momento y acuérdate de todas las escenas del video que tenemos de nuestra relación, con la canción «Until I Found You». Ahí estamos los dos, y nada de eso se va.

Pronto volvemos a estar juntos, y mientras tanto aquí tienes mi abrazo.

Te amo.`
  },
  {
    emoji: "🤗", title: "Ábrela cuando estés triste", sign: "Tu Joshua 💞",
    fecha: "2026-12-01",
    grupo: "cuando",
    text: `Mi amor.

Si estás aquí es porque hoy no es un buen día, y quiero que sepas que no tienes que explicarme nada, ni sonreír, ni ser fuerte.

Lo que sí quiero que recuerdes es lo increíble que eres y el brillo único que siempre tienes en ti. Eres fuerte y valiente, como aquella vez que subimos a la rueda moscovita.

Los días tristes pasan, y yo me quedo. Si quieres hablar, me llamas. Si no, te acompaño en silencio, con un abrazo reconfortante, como tu lugar seguro, o con tu helado Pop 2 Go.

Todo va a estar bien. Te amo.`
  },
  {
    emoji: "🌙", title: "Ábrela cuando no puedas dormir", sign: "Tu Joshua 💞",
    fecha: "2026-12-01",
    grupo: "cuando",
    text: `Mi Zuly.

Respira hondo. Hoy no hay nada que resolver y nada que demostrar.

Piensa en cómo se empieza a sentir tu respiración cuando me das un abrazo, y cuando me escuchas decir que todo ya pasó, que estamos bien. Eso es lo único que tienes que hacer ahora.

Yo estoy en algún lugar pensando en ti y deseando que descanses. Mañana será otro día y lo vamos a poder.

Buenas noches, mi amor. Te cuido desde aquí.`
  },
  {
    emoji: "💪", title: "Ábrela cuando dudes de ti", sign: "Tu Joshua 💞",
    fecha: "2026-12-01",
    grupo: "cuando",
    text: `Mi Zuly.

Sé que a veces dudas de ti, y quiero que leas con calma lo que yo veo.

Veo a una enfermera brillante, imparable, única, dedicada y la mejor. Veo a una mujer con una fuerza absoluta, que siempre intenta hacer lo mejor.

Cuando tú te ves pequeña, yo te veo grande, y siempre ha sido así. Estoy muy orgulloso de ti, aunque hoy no lo sientas.

Eres mucho más de lo que crees. Te amo.`
  },
  {
    emoji: "🎉", title: "Ábrela cuando estés feliz", sign: "Tu Joshua 💞",
    fecha: "2026-12-01",
    grupo: "cuando",
    text: `Mi Zuly.

Si estás leyendo esto, algo bueno te pasó, y solo por eso ya me alegro. No sé qué fue, pero siempre es increíble poder verte sonreír y ver cómo se ponen brillosos esos ojos hermosos de felicidad.

Disfrútalo todo, sin pensar en lo que viene después. Y cuéntamelo, que quiero celebrarlo contigo, aunque sea comiendo dos hamburguesas de Don Lucho y un batido.

Ver feliz a mi persona favorita es lo que más disfruto en el mundo. Te amo.`
  },
  {
    emoji: "🕊️", title: "Ábrela cuando estemos peleados", sign: "Tu Joshua 💞",
    fecha: "2026-12-01",
    grupo: "cuando",
    text: `Mi Zuly.

Si estás leyendo esto es porque discutimos, y antes que nada quiero decirte algo: discúlpame mucho. Lo que más me importa eres tú, no tener la razón.

Sé que a veces sientes que no te entiendo en una primera instancia, y estoy trabajando en eso.

No quiero ganar una discusión, quiero ganar contigo. Somos un equipo, y los equipos se pelean, pero siempre vuelven a ser equipo.

Ven, hablemos con calma. Te amo.`
  },
  {
    emoji: "🩺", title: "Ábrela cuando salgas cansada del trabajo", sign: "Tu Joshua 💞",
    fecha: "2026-12-01",
    grupo: "cuando",
    text: `Mi Zuly.

Si estás leyendo esto, acabas de terminar un turno largo y llegaste con el cuerpo cansado y la cabeza llena.

Quiero que sepas que aguantar una jornada pesada, llegar al final del día y continuar vale mucho, aunque nadie te lo diga. Yo sí lo veo, y estoy orgulloso.

Ahora quítate los zapatos. Toma un poco de agua, come algún dulce que tengas, dúchate y deja de pensar en el resto: solo tómate un respiro para ti primero. Ya cumpliste por hoy.

Aquí tienes mi abrazo cuando quieras. Te amo.`
  },
  {
    emoji: "💍", title: "Ábrela cuando quieras recordar por qué dijiste que sí", sign: "Tu Joshua 💞",
    fecha: "2026-12-01",
    grupo: "cuando",
    text: `Mi Prometida.

Si estás leyendo esto, quizá hoy te acordaste de la noche del 28 de noviembre y quieres recordar por qué lo hicimos.

Yo te lo cuento. Te pedí que te cases conmigo porque contigo me siento en casa y eres el gran amor de mi vida. Y lo haría otra vez, todos los días.

Si algún día el camino se hace difícil, estaré ahí para sostenerte, para abrazarte y mimarte. Jamás vas a estar sola, siempre siempre estaré contigo.

Te amo.`
  },
  {
    emoji: "🎄", title: "Nuestra última Navidad como novios", sign: "Te amo con locura 💞 Tu Joshua",
    fecha: "2026-12-24", unlockAt: "2026-12-24",
    text: `Mi Zuly:

Esta Navidad es distinta, y lo siento desde que empezó diciembre. Es la primera como prometidos, y también la última como novios, porque la próxima, si Dios quiere, ya seremos esposos. Me da emoción y también un poquito de nostalgia, y me gusta sentir las dos cosas juntas.

Me encanta pasarla contigo, en tu casa, con tu familia, con esa cena especial que hace que todo se sienta hogar. Todavía me acuerdo de todas las cenas que hemos tenido juntos, unas más mágicas, otras más llenas de amor, pero todas a tu lado, y eso es lo que tanto me gusta, porque soy feliz cuando estoy contigo.

Le pido a Dios que te dé mucha salud, sabiduría, tranquilidad y paz, para que puedas lograr todas tus metas. Y te prometo algo: el próximo año habrá un regalo para ti debajo del árbol, y ya no será de tu novio, será de tu esposo.

Feliz Navidad, Mi Zuly. Juntos, más allá de un por siempre siempre.`
  },
  {
    emoji: "🥂", title: "Lo que se queda y lo que me llevo", sign: "Tu Joshua 💛",
    fecha: "2026-12-24", unlockAt: "2026-12-31",
    text: `Mi Zuly, mi prometida hermosa:

Antes de que termine el año quiero hacer dos listas, como cuando uno hace maleta.

En la primera va lo que quiero dejar en 2026: las peleas, las palabras duras, las tristezas, los llantos tristes y las emociones negativas. No porque no hayan pasado, sino porque ya aprendimos de ellas y no necesitamos cargarlas más.

En la segunda va lo que me quiero llevar a 2027: el amor intacto, la seguridad, la felicidad, el apoyo, la compañía y el juntos, más allá de un por siempre siempre.

Mi deseo para ti es que sanes el corazón. Mi deseo para los dos es que sanemos juntos y podamos disfrutar de nuestro amor, siendo de verdad un equipo, una familia de dos. También deseo que se den las cosas para que podamos estar en Chile.

Sé que a ti te gustan las uvas, la ropa amarilla y la carta de año nuevo, así que esas tradiciones van. Las demás las conversamos juntos.

Y te prometo algo concreto: voy a cuidarte y a llenarte de amor, y cada día voy a hacerte sentir la chica más hermosa del mundo.

Te amo, Muñeca. Feliz año nuevo.`
  },
  {
    emoji: "✨", title: "Nuestro 2026", sign: "Te amo con locura, mi prometida 💍 Tu Joshua",
    fecha: "2026-12-24", unlockAt: "2026-12-31",
    text: `Mi Zuly:

Si tuviera que contar nuestro 2026, empezaría por lo que soñamos juntos.

Quisimos emprender con videos de motivación para redes sociales, y quisimos juntar dinero para casarnos. Fue un año de metas y de esfuerzo, y de pensar en nuestro futuro como algo que se construye.

Hubo también una parte difícil: cuando entraste al trabajo, sentí que nos alejábamos. Me dolió, y lo recuerdo con honestidad. Pero aquí seguimos, juntos, y eso dice más que cualquier otra cosa.

Hubo momentos que atesoro de verdad. Cada vez que fuimos a comer el helado favorito de Mi Zuly. El día en que me dejaste amarte un poquito más y darle amor a tus manitos. Ese día me sorprendiste más de lo que crees.

Y llegó el gran día, vino el 28 de noviembre, en el restaurante más bonito, con una noche de ensueño. Estabas tan hermosa. Al pedirte que te cases conmigo confieso que sentí una paz inmediata, una tranquilidad que no había sentido antes. Hubo nervios por momentos, pero seguridad en todo. Me sentí tu caballero, y tú, toda una doncella hermosa. Fue el mejor momento de mi vida, de seguro que sí. Luego llegó el día en que tu príncipe se enfrentó al dragón del cuento para pedir tu mano a tus padres, tu príncipe tan seguro que fue por todo a salvarte. Te amo.

Este año aprendí a interpretarte mejor. A veces no lograba descifrarte, y todavía me queda trabajo, pero en eso estoy. Y aprendí a amarte más, que quizás es lo más importante.

Eres el gran amor de mi vida, mi niña hermosa. Gracias por este año.`
  }
];
