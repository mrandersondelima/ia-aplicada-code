await modelo.save('localstorage://meu-modelo');      // ou 'downloads://meu-modelo'
const carregado = await tf.loadLayersModel('localstorage://meu-modelo');
