<script setup lang="ts">
/** Versão em uso (ajuda no suporte: diz qual app e qual pacote de interface o usuário está rodando). */
import { App } from '@capacitor/app'
import type { NativeBuild } from '~/utils/version'

const web = useRuntimeConfig().public.appVersion
const native = ref<NativeBuild | null>(null)

onMounted(async () => {
  if (!isNativeApp()) return
  try {
    native.value = await App.getInfo()
  }
  catch {
    // Sem a informação nativa, fica só a versão da interface.
  }
})
</script>

<template>
  <p class="text-center text-xs text-muted select-text">{{ describeVersion(web, native) }}</p>
</template>
