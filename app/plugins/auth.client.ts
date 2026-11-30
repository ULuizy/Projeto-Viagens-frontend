/** Restaura a sessão (refresh token em cookie HttpOnly) assim que o app abre no navegador. */
export default defineNuxtPlugin(() => {
  void useAuthStore().init()
})
