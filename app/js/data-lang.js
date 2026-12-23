'use strict';
/* v10 — Più frasi, indovinelli e botta e risposta per inglese e spagnolo.
   Frasi: a = parola mancante (chiave inglese di NS.WORDS), s = frase, it = traduzione, lvl = fascia 1-8.
   Indovinelli: q = testo, a = parola, x = parole da non usare come risposte sbagliate. */
(function (NS) {
    var S = function (lvl, a, s, it) { return ({ lvl: lvl, a: a, s: s, it: it }); };
    NS.SENTENCES = NS.SENTENCES.concat([
        S(1, 'bird', 'The ___ can fly.', 'L’uccello può volare.'), S(1, 'fish', 'The ___ is in the water.', 'Il pesce è nell’acqua.'), S(1, 'mother', 'My ___ is at home.', 'Mia mamma è a casa.'), S(1, 'banana', 'The ___ is yellow.', 'La banana è gialla.'),
        S(1, 'red', 'The apple is ___.', 'La mela è rossa.'), S(1, 'house', 'This is my ___.', 'Questa è la mia casa.'),
        S(2, 'bed', 'The cat is on the ___.', 'Il gatto è sul letto.'), S(2, 'milk', 'The baby drinks ___.', 'Il bebè beve il latte.'), S(2, 'cake', 'I like this ___.', 'Mi piace questa torta.'), S(2, 'horse', 'The ___ is brown.', 'Il cavallo è marrone.'),
        S(2, 'door', 'Open the ___, please.', 'Apri la porta, per favore.'), S(2, 'shoe', 'Where is my ___?', 'Dov’è la mia scarpa?'), S(2, 'hand', 'Give me your ___.', 'Dammi la mano.'),
        S(3, 'lion', 'The ___ is very big.', 'Il leone è molto grande.'), S(3, 'cheese', 'The mouse eats the ___.', 'Il topo mangia il formaggio.'), S(3, 'window', 'The bird is at the ___.', 'L’uccello è alla finestra.'), S(3, 'car', 'My father has a red ___.', 'Mio papà ha un’auto rossa.'),
        S(3, 'snow', 'I play in the ___.', 'Gioco nella neve.'), S(3, 'hat', 'He has a blue ___.', 'Lui ha un cappello blu.'), S(3, 'park', 'We play in the ___.', 'Giochiamo nel parco.'), S(3, 'sleep', 'The baby wants to ___.', 'Il bebè vuole dormire.'),
        S(4, 'monkey', 'The ___ eats a banana.', 'La scimmia mangia una banana.'), S(4, 'breakfast', 'I have milk for ___.', 'Bevo il latte a colazione.'), S(4, 'kitchen', 'My mother is in the ___.', 'Mia mamma è in cucina.'), S(4, 'train', 'The ___ is very long.', 'Il treno è molto lungo.'),
        S(4, 'tired', 'The dog is ___ today.', 'Oggi il cane è stanco.'), S(4, 'trousers', 'My ___ are blue.', 'I miei pantaloni sono blu.'),
        S(5, 'turtle', 'The ___ walks slowly.', 'La tartaruga cammina lentamente.'), S(5, 'garden', 'There are flowers in the ___.', 'Ci sono dei fiori nel giardino.'), S(5, 'plane', 'The ___ flies over the city.', 'L’aereo vola sopra la città.'),
        S(5, 'tomorrow', 'We go to the beach ___.', 'Domani andiamo in spiaggia.'), S(5, 'vegetables', 'Eat your ___, please.', 'Mangia le verdure, per favore.'), S(5, 'listen', 'I ___ to music every day.', 'Ascolto la musica ogni giorno.'),
        S(6, 'whale', 'The ___ lives in the sea.', 'La balena vive nel mare.'), S(6, 'village', 'My grandmother lives in a ___.', 'Mia nonna vive in un villaggio.'), S(6, 'boots', 'I wear my ___ in the rain.', 'Metto gli stivali sotto la pioggia.'),
        S(6, 'weather', 'The ___ is beautiful today.', 'Oggi il tempo è bellissimo.'), S(6, 'carry', 'Can you ___ my backpack?', 'Puoi portare il mio zaino?'),
        S(7, 'eagle', 'The ___ can see very far.', 'L’aquila vede molto lontano.'), S(7, 'answer', 'I know the ___.', 'So la risposta.'), S(7, 'finish', 'We ___ school at four.', 'Finiamo la scuola alle quattro.'),
        S(8, 'excited', 'The children are ___ today.', 'Oggi i bambini sono entusiasti.'), S(8, 'hungry', 'The bear is ___ in the morning.', 'La mattina l’orso è affamato.'), S(8, 'evening', 'In the ___ we read a book.', 'La sera leggiamo un libro.')
    ]);
    NS.SENTENCES_ES = NS.SENTENCES_ES.concat([
        S(1, 'bird', 'El ___ vuela.', 'L’uccello vola.'), S(1, 'fish', 'El ___ nada.', 'Il pesce nuota.'), S(1, 'house', 'Esta es mi ___.', 'Questa è la mia casa.'), S(1, 'mother', 'Mi ___ está en casa.', 'Mia mamma è a casa.'), S(1, 'banana', 'El ___ es amarillo.', 'La banana è gialla.'), S(1, 'red', 'El coche es ___.', 'L’auto è rossa.'),
        S(2, 'bed', 'El gato está en la ___.', 'Il gatto è sul letto.'), S(2, 'milk', 'El bebé bebe ___.', 'Il bebè beve il latte.'), S(2, 'horse', 'El ___ es marrón.', 'Il cavallo è marrone.'), S(2, 'door', 'Abre la ___, por favor.', 'Apri la porta, per favore.'), S(2, 'hand', 'Dame la ___.', 'Dammi la mano.'), S(2, 'cake', 'Me gusta esta ___.', 'Mi piace questa torta.'),
        S(3, 'lion', 'El ___ es muy grande.', 'Il leone è molto grande.'), S(3, 'cheese', 'El ratón come ___.', 'Il topo mangia il formaggio.'), S(3, 'car', 'Mi padre tiene un ___ rojo.', 'Mio papà ha un’auto rossa.'), S(3, 'snow', 'Juego en la ___.', 'Gioco nella neve.'), S(3, 'park', 'Jugamos en el ___.', 'Giochiamo nel parco.'), S(3, 'sleep', 'El bebé quiere ___.', 'Il bebè vuole dormire.'),
        S(4, 'monkey', 'El ___ come un plátano.', 'La scimmia mangia una banana.'), S(4, 'kitchen', 'Mi madre está en la ___.', 'Mia mamma è in cucina.'), S(4, 'train', 'El ___ es muy largo.', 'Il treno è molto lungo.'), S(4, 'breakfast', 'Bebo leche en el ___.', 'Bevo il latte a colazione.'), S(4, 'library', 'Leemos libros en la ___.', 'Leggiamo libri in biblioteca.'),
        S(5, 'turtle', 'La ___ camina despacio.', 'La tartaruga cammina lentamente.'), S(5, 'garden', 'Hay flores en el ___.', 'Ci sono dei fiori nel giardino.'), S(5, 'plane', 'El ___ vuela sobre la ciudad.', 'L’aereo vola sopra la città.'), S(5, 'vegetables', 'Come tus ___, por favor.', 'Mangia le verdure, per favore.'), S(5, 'listen', 'Me gusta ___ música.', 'Mi piace ascoltare la musica.'),
        S(6, 'whale', 'La ___ vive en el mar.', 'La balena vive nel mare.'), S(6, 'village', 'Mi abuela vive en un ___.', 'Mia nonna vive in un villaggio.'), S(6, 'boots', 'Llevo ___ cuando llueve.', 'Porto gli stivali quando piove.'), S(6, 'weather', 'Hoy hace buen ___.', 'Oggi fa bel tempo.'),
        S(7, 'eagle', 'El ___ ve muy lejos.', 'L’aquila vede molto lontano.'), S(7, 'answer', 'Yo sé la ___.', 'Io so la risposta.'), S(7, 'question', 'Tengo una ___.', 'Ho una domanda.'),
        S(8, 'finish', 'Quiero ___ los deberes.', 'Voglio finire i compiti.'), S(8, 'evening', 'Por la ___ leemos un libro.', 'La sera leggiamo un libro.'), S(8, 'afternoon', 'Por la ___ juego en el parque.', 'Il pomeriggio gioco nel parco.')
    ]);
    var Q = function (a, en, es, x) { return ({ a: a, en: en, es: es, x: x || [] }); };
    NS.RIDDLES = [
        Q('cat', 'It is an animal. It says meow.', 'Es un animal. Dice miau.'), Q('sun', 'It is yellow. It is in the sky.', 'Es amarillo. Está en el cielo.', ['star', 'moon', 'bird', 'plane', 'cloud']), Q('milk', 'It is white. You can drink it.', 'Es blanca. La puedes beber.', ['water']),
        Q('elephant', 'It has a very long nose. It is very big.', 'Tiene la nariz muy larga. Es muy grande.'), Q('bed', 'You sleep in it.', 'Duermes en ella.', ['house']), Q('banana', 'It is a long yellow fruit.', 'Es una fruta larga y amarilla.', ['lemon']),
        Q('bird', 'It is an animal. It can fly.', 'Es un animal. Puede volar.', ['eagle', 'duck']), Q('door', 'You open it with a key.', 'La abres con una llave.', ['house', 'car']), Q('bicycle', 'It has two wheels.', 'Tiene dos ruedas.'),
        Q('book', 'You read it before you sleep.', 'Lo lees antes de dormir.', ['notebook']), Q('fish', 'It lives in the water. It can swim.', 'Vive en el agua y nada.', ['whale', 'duck', 'turtle', 'frog']), Q('hat', 'You wear it on your head.', 'Lo llevas en la cabeza.'),
        Q('snow', 'It is cold and white.', 'Es fría y blanca.', ['ice cream', 'milk', 'cloud']), Q('frog', 'It is green. It can jump.', 'Es verde y salta mucho.'), Q('carrot', 'It is orange. The rabbit eats it.', 'Es naranja. El conejo la come.', ['orange']),
        Q('eye', 'You can see with it.', 'Con él puedes ver.', ['window']), Q('moon', 'It is in the sky at night.', 'Está en el cielo por la noche.', ['star', 'cloud']), Q('dog', 'It says woof. It is your friend.', 'Dice guau. Es tu amigo.'),
        Q('turtle', 'It is very slow. It has a house on its back.', 'Es muy lenta. Lleva la casa en la espalda.'), Q('school', 'Children go there to learn.', 'Los niños van allí para aprender.', ['library', 'classroom', 'museum']), Q('hospital', 'You go there when you are ill.', 'Vas allí cuando estás enfermo.'),
        Q('plane', 'It can fly, but it is not an animal.', 'Vuela, pero no es un animal.'), Q('ice cream', 'It is cold and sweet.', 'Es frío y dulce.', ['cake', 'strawberry']), Q('forest', 'It has many trees.', 'Tiene muchos árboles.', ['park', 'garden', 'mountain'])
    ];
    var A = function (en, ea, eb, es, sa, sb, it) { return ({ en: [en, ea, eb], es: [es, sa, sb], it: it }); };
    NS.TALKS = [
        A('What colour is the sun?', 'It is yellow.', ['It is a cat.', 'I am six.', 'In the kitchen.', 'Yes, I do.'], '¿De qué color es el sol?', 'Es amarillo.', ['Es un gato.', 'Tengo seis años.', 'En la cocina.', 'Sí, mucho.'], 'Di che colore è il sole?'),
        A('How old are you?', 'I am six.', ['I am happy.', 'It is blue.', 'My name is Anna.', 'Two apples.'], '¿Cuántos años tienes?', 'Tengo seis años.', ['Tengo un gato.', 'Es azul.', 'Me llamo Ana.', 'Dos manzanas.'], 'Quanti anni hai?'),
        A('What is your name?', 'My name is Anna.', ['I am six.', 'It is a dog.', 'At school.', 'No, thank you.'], '¿Cómo te llamas?', 'Me llamo Ana.', ['Tengo seis años.', 'Es un perro.', 'En la escuela.', 'No, gracias.'], 'Come ti chiami?'),
        A('Where is the cat?', 'It is on the bed.', ['It is Monday.', 'It is seven.', 'She is my sister.', 'Yes, it can.'], '¿Dónde está el gato?', 'Está en la cama.', ['Es lunes.', 'Son siete.', 'Es mi hermana.', 'Sí, puede.'], 'Dov’è il gatto?'),
        A('Do you like pizza?', 'Yes, I do.', ['It is red.', 'At night.', 'In the garden.', 'She is ten.'], '¿Te gusta la pizza?', 'Sí, mucho.', ['Es roja.', 'Por la noche.', 'En el jardín.', 'Tiene diez años.'], 'Ti piace la pizza?'),
        A('How many eyes have you got?', 'Two.', ['Blue shoes.', 'Ten years old.', 'In the park.', 'My mother.'], '¿Cuántos ojos tienes?', 'Dos.', ['Zapatos azules.', 'Diez años.', 'En el parque.', 'Mi madre.'], 'Quanti occhi hai?'),
        A('Who is she?', 'She is my sister.', ['It is a chair.', 'They are green.', 'At four.', 'I drink milk.'], '¿Quién es ella?', 'Es mi hermana.', ['Es una silla.', 'Son verdes.', 'A las cuatro.', 'Bebo leche.'], 'Chi è lei?'),
        A('Can a fish fly?', 'No, it cannot.', ['Yes, it can.', 'It is my book.', 'I am tired.', 'In the box.'], '¿Puede volar un pez?', 'No, no puede.', ['Sí, puede.', 'Es mi libro.', 'Estoy cansado.', 'En la caja.'], 'Un pesce può volare?'),
        A('When do you sleep?', 'At night.', ['In the car.', 'With a pencil.', 'It is white.', 'Five.'], '¿Cuándo duermes?', 'Por la noche.', ['En el coche.', 'Con un lápiz.', 'Es blanco.', 'Cinco.'], 'Quando dormi?'),
        A('Where do you learn?', 'At school.', ['At ten.', 'It is sweet.', 'I like cake.', 'Three.'], '¿Dónde aprendes?', 'En la escuela.', ['A las diez.', 'Es dulce.', 'Me gusta la tarta.', 'Tres.'], 'Dove impari?'),
        A('What do you drink?', 'I drink water.', ['I eat an apple.', 'I read a book.', 'It is sunny.', 'My brother.'], '¿Qué bebes?', 'Bebo agua.', ['Como una manzana.', 'Leo un libro.', 'Hace sol.', 'Mi hermano.'], 'Che cosa bevi?'),
        A('Is the elephant small?', 'No, it is big.', ['Yes, it is small.', 'It is Friday.', 'I am at home.', 'Two eggs.'], '¿Es pequeño el elefante?', 'No, es grande.', ['Sí, es pequeño.', 'Es viernes.', 'Estoy en casa.', 'Dos huevos.'], 'L’elefante è piccolo?'),
        A('How are you?', 'I am fine, thank you.', ['I am seven.', 'I am a cat.', 'It is a pen.', 'On the table.'], '¿Cómo estás?', 'Muy bien, gracias.', ['Tengo siete años.', 'Soy un gato.', 'Es un bolígrafo.', 'En la mesa.'], 'Come stai?'),
        A('What can you read?', 'A book.', ['A lemon.', 'A chair.', 'Some milk.', 'A shoe.'], '¿Qué puedes leer?', 'Un libro.', ['Un limón.', 'Una silla.', 'Leche.', 'Un zapato.'], 'Che cosa puoi leggere?'),
        A('What day comes after today?', 'Tomorrow.', ['Yesterday.', 'Morning.', 'Winter.', 'Seven.'], '¿Qué día viene después de hoy?', 'Mañana.', ['Ayer.', 'La noche.', 'El invierno.', 'Siete.'], 'Che giorno viene dopo oggi?'),
        A('Where does a fish live?', 'In the water.', ['In a tree.', 'On the bus.', 'At nine.', 'It is orange.'], '¿Dónde vive un pez?', 'En el agua.', ['En un árbol.', 'En el autobús.', 'A las nueve.', 'Es naranja.'], 'Dove vive un pesce?')
    ];
})(window.LogicLand);
