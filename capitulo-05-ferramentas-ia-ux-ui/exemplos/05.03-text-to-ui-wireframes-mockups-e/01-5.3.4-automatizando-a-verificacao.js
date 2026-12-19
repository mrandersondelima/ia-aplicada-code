const html = `<html><head><title>x</title><style>.b{color:#ff00ff}</style></head><body><main><h1>Oi</h1><img src="a.png"><input name="cep"><button></button></main></body></html>`;
const r = verificarHTML(html, new Set(['#1a56db', '#111827', '#ffffff']));
// esperado: html-lang (erro), viewport (aviso), img-alt (erro), label (erro), nome-acessivel (erro), token-cor (aviso)
console.table(r);
