<script lang="ts">
  import CalendarGrid from "$lib/components/CalendarGrid.svelte";
  import DayGrid from "@/components/DayGrid.svelte";
  import type { Reservation } from "./api/reservation/+server";
  import { Button } from "@/components/ui/button";
  import { ADMIN_WA_NUMBER } from "@/utils";

  let { data }: { data: { data: Reservation[] } } = $props();

  let selectedDate: Date | null = $state(null);
</script>

<header class="px-4 py-2 border-b flex justify-between items-center bg-card">
  <h1 class="font-semibold text-lg text-balance">Reservasi</h1>
  <a
    href={`https://wa.me/${ADMIN_WA_NUMBER}?text=Hi Admin, `}
    target="_blank"
    rel="noopener noreferrer"
  >
    <Button class="px-4 bg-[#25D366] hover:bg-[#1DA851] text-white"
      >Contact</Button
    >
  </a>
</header>
<div class="relative min-h-screen">
  {#if selectedDate}
    <DayGrid {data} bind:selectedDate />
  {:else}
    <CalendarGrid {data} bind:selectedDate />
  {/if}
</div>
