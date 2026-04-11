import { mount, type ComponentMountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'
import vuetify from '@/plugins/vuetify'

export function mountWithVuetify<T extends Component>(
  component: T,
  options: ComponentMountingOptions<T> = {} as ComponentMountingOptions<T>,
) {
  const merged = {
    ...options,
    global: {
      ...options.global,
      plugins: [...(options.global?.plugins ?? []), vuetify],
    },
  } as ComponentMountingOptions<T>
  return mount(component, merged)
}
