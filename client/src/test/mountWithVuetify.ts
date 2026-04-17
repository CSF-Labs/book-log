import { mount, type ComponentMountingOptions } from '@vue/test-utils';
import type { Component } from 'vue';
import vuetify from '@/plugins/vuetify';

/**
 * Mounts a Vue component with Vuetify plugin for testing.
 *
 * Automatically injects the Vuetify plugin into the mounted component's
 * global config, simplifying test setup for Vuetify-dependent components.
 *
 * @template T - The component type being mounted
 * @param {T} component - Vue component to mount
 * @param {ComponentMountingOptions<T>} [options={}] - Mount options (props, slots, etc.)
 * @returns {VueWrapper} Mounted component wrapper with Vuetify available
 */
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
  } as ComponentMountingOptions<T>;
  return mount(component, merged);
}
