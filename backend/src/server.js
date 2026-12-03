const os = require('os');
const config = require('./config');
const criarApp = require('./app');
const { iniciarBanco } = require('./database');

function ipsDaRede() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);
}

async function iniciar() {
  const { criado } = await iniciarBanco();
  if (criado) console.log('Banco criado com o cardápio de exemplo.');

  criarApp().listen(config.porta, '0.0.0.0', () => {
    console.log('\n=====================================');
    console.log(' Lanche da Madruga - API rodando!');
    console.log(` No PC:            http://localhost:${config.porta}/api/health`);
    console.log(` Emulador Android: http://10.0.2.2:${config.porta}`);
    ipsDaRede().forEach((ip) => console.log(` Celular (Wi-Fi):  http://${ip}:${config.porta}`));
    console.log(` Admin: usuário "${config.admin.usuario}" (senha definida no .env)`);
    console.log('=====================================\n');
  });
}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar o servidor:', erro);
  process.exit(1);
});
