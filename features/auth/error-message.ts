export function authErrorMessage(code: string | undefined) {
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "E-mail ou senha incorretos.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Este e-mail já está cadastrado.";
    default:
      return "Não foi possível acessar o serviço. Tente novamente mais tarde.";
  }
}
