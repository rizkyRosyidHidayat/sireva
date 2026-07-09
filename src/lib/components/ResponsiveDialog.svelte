<script lang="ts">
  import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
  } from "$lib/components/ui/dialog";
  import type { Snippet } from "svelte";

  let {
    open = $bindable(false),
    title,
    description = "",
    children,
  }: {
    open: boolean;
    title: string;
    description?: string;
    children: Snippet;
  } = $props();
</script>

<Dialog bind:open>
  <DialogContent
    class="max-h-[90vh] overflow-y-auto max-md:top-auto! max-md:bottom-0! max-md:left-0! max-md:right-0! max-md:transform-none! max-md:translate-x-0! max-md:translate-y-0! max-md:max-w-full! max-md:w-full! max-md:rounded-b-none! max-md:rounded-t-2xl! max-md:max-h-[85vh]! max-md:p-6!"
  >
    <DialogHeader>
      <DialogTitle>{title}</DialogTitle>
      {#if description}
        <DialogDescription>{description}</DialogDescription>
      {/if}
    </DialogHeader>
    {@render children?.()}
  </DialogContent>
</Dialog>
