const texto = '{"nome":"Ana","notas":[8,9.5],"ativa":true}';
const obj = JSON.parse(texto);           // texto -> objeto
console.log(obj.notas[1]);                // 9.5
console.log(JSON.stringify(obj, null, 2)); // objeto -> texto formatado
