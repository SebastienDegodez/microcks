<script lang="ts">
  import { tick } from 'svelte';
  import { Button } from '@microcks/deep-ink';
  import { m } from '#lib/paraglide/messages.js';
  import { getLocale, locales, setLocale, type Locale } from '#lib/paraglide/runtime.js';

  /** Each language is named in its own language, so a reader finds theirs whatever the current UI language. */
  const NAMES: Record<Locale, string> = { en: 'English', fr: 'Français' };

  const current = getLocale();
  let open = $state(false);
  let root: HTMLElement;
  let button = $state<HTMLElement | null>(null);

  const items = () => Array.from(root.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));

  async function openMenu() {
    open = true;
    await tick();
    (items().find((b) => b.getAttribute('aria-checked') === 'true') ?? items()[0])?.focus();
  }

  function close(focusButton = true) {
    open = false;
    if (focusButton) button?.focus();
  }

  function choose(locale: Locale) {
    if (locale === current) return close();
    // Writes the `microcks-locale` cookie and reloads, so the server and every message use the new language.
    setLocale(locale);
  }

  function onMenuKey(e: KeyboardEvent) {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') list[(i + 1) % list.length]?.focus();
    else if (e.key === 'ArrowUp') list[(i - 1 + list.length) % list.length]?.focus();
    else if (e.key === 'Home') list[0]?.focus();
    else if (e.key === 'End') list[list.length - 1]?.focus();
    else if (e.key === 'Escape') close();
    else if (e.key === 'Tab') return close(false);
    else return;
    e.preventDefault();
  }

  function dismissOnOutside(node: HTMLElement) {
    const onClick = (e: MouseEvent) => {
      if (open && !node.contains(e.target as Node)) close(false);
    };
    document.addEventListener('click', onClick);
    return { destroy: () => document.removeEventListener('click', onClick) };
  }
</script>

<div class="demo-lang" bind:this={root} use:dismissOnOutside>
  <!-- Same square secondary control as the theme toggle next to it. The visible code stays in the accessible name. -->
  <Button
    variant="secondary"
    iconOnly
    class="demo-lang-button"
    bind:ref={button}
    aria-haspopup="menu"
    aria-expanded={open}
    aria-label={m.shell_language_menu({ code: current.toUpperCase(), name: NAMES[current] })}
    onclick={() => (open ? close() : openMenu())}
  >
    {current.toUpperCase()}
  </Button>
  {#if open}
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div class="demo-user-menu demo-lang-menu" role="menu" aria-label={m.shell_language_list()} tabindex="-1" onkeydown={onMenuKey}>
      {#each locales as locale (locale)}
        <button
          type="button"
          role="menuitemradio"
          aria-checked={locale === current}
          lang={locale}
          class="demo-user-menu-item"
          tabindex="-1"
          onclick={() => choose(locale)}
        >
          {NAMES[locale]}
        </button>
      {/each}
    </div>
  {/if}
</div>
