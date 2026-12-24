/* ============================================================
   BARAJA PARA CONVERSAR
   Cada carta:  c = categoría (clave de abajo)   q = la pregunta
   Para agregar una: copia una línea al final y cámbiala.
   ============================================================ */
window.ZULY_BARAJA = {
  titulo: 'Baraja para conversar',
  intro: 'Voltea una carta y respondan las dos. Sin prisa.',
  mensaje: '🃏 Me tocó esta pregunta en la baraja: «{pregunta}»\n\nMi respuesta: ',
  categorias: {
    recuerdos: { e: '💭', n: 'Recuerdos' },
    nosotros: { e: '💞', n: 'Nosotros' },
    futuro: { e: '🏠', n: 'Nuestro futuro' },
    suenos: { e: '🌟', n: 'Sueños' },
    divertidas: { e: '🎈', n: 'Para reír' }
  },
  cartas: [
    { c: 'recuerdos', q: '¿Qué recuerdo de tu niñez te hace feliz cada vez que lo piensas?' },
    { c: 'recuerdos', q: '¿Cuál es el primer recuerdo que tienes de nosotros dos?' },
    { c: 'recuerdos', q: '¿Qué momento de nuestra historia vivirías otra vez?' },
    { c: 'recuerdos', q: '¿Hay alguna canción que te lleve directo a un recuerdo? ¿Cuál y a cuál?' },
    { c: 'recuerdos', q: '¿Cuál ha sido la Navidad que más has disfrutado en tu vida y por qué?' },
    { c: 'recuerdos', q: '¿Cuál es lo más valiente que has hecho?' },
    { c: 'nosotros', q: '¿Qué es lo que más te gusta de cómo nos tratamos?' },
    { c: 'nosotros', q: '¿Qué detalle pequeño mío te hace sentir querida?' },
    { c: 'nosotros', q: '¿Qué te gustaría que hiciéramos más seguido?' },
    { c: 'nosotros', q: '¿Cómo te gusta que te consuele cuando estás triste o cansada?' },
    { c: 'nosotros', q: '¿Qué aprendiste de nosotros este año?' },
    { c: 'nosotros', q: '¿Cuál crees que es nuestra mejor cualidad como pareja?' },
    { c: 'nosotros', q: '¿Qué es lo que más extrañas cuando no estamos juntos?' },
    { c: 'futuro', q: '¿Cómo imaginas nuestra casa?' },
    { c: 'futuro', q: '¿Cómo sueñas que sea nuestra boda?' },
    { c: 'futuro', q: '¿Cómo te imaginas un domingo cualquiera en familia dentro de cinco años?' },
    { c: 'futuro', q: '¿Qué lugar del mundo te gustaría conocer conmigo?' },
    { c: 'futuro', q: '¿Qué tres cosas te gustaría que hiciéramos en nuestro primer año de casados?' },
    { c: 'futuro', q: '¿Qué tradiciones te gustaría crear en nuestra familia?' },
    { c: 'futuro', q: '¿Qué es lo que más te emociona de empezar una vida nueva juntos?' },
    { c: 'suenos', q: '¿Cuál es tu mayor sueño y cómo puedo ayudarte a lograrlo?' },
    { c: 'suenos', q: '¿Qué meta quieres cumplir antes de que termine el próximo año?' },
    { c: 'suenos', q: '¿Qué te da miedo y cómo puedo acompañarte con eso?' },
    { c: 'suenos', q: '¿Qué te gustaría aprender este año?' },
    { c: 'divertidas', q: 'Si solo pudieras comer una cosa el resto de tu vida, ¿qué sería?' },
    { c: 'divertidas', q: 'Si mañana nos ganáramos un viaje sorpresa, ¿a dónde irías?' },
    { c: 'divertidas', q: '¿Qué superpoder elegirías y para qué lo usarías con nosotros?' },
    { c: 'divertidas', q: '¿Qué película podrías ver mil veces sin aburrirte?' },
    { c: 'divertidas', q: '¿Cuál sería el título de la película de nuestra historia?' },
    { c: 'divertidas', q: 'Si solo pudieras pedir un sabor de helado para siempre, ¿cuál sería?' }
  ]
};
