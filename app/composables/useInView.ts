/**
 * `true` quando o elemento chega à tela (com uma pequena folga) e permanece assim. Serve para só pedir a foto de um
 * fornecedor quando ela vai ser vista: o `loading="lazy"` do navegador antecipa muitas telas, e cada foto pode custar.
 */
export function useInView(target: Ref<HTMLElement | null>, rootMargin = '150px') {
  const visible = ref(false)
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    if (!target.value || typeof IntersectionObserver === 'undefined') {
      visible.value = true
      return
    }
    observer = new IntersectionObserver((entries) => {
      if (!entries.some(e => e.isIntersecting)) return
      visible.value = true
      observer?.disconnect()
    }, { rootMargin })
    observer.observe(target.value)
  })
  onBeforeUnmount(() => observer?.disconnect())

  return visible
}
