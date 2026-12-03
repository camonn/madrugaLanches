/** Erro de negócio com status HTTP, tratado pelo middleware de erros */
class AppError extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.name = 'AppError';
    this.status = status;
  }
}

module.exports = AppError;
