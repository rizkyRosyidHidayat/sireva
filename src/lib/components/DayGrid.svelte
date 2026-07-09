<script lang="ts">
  import { addDays, format, isSameDay, subDays } from "date-fns";
  import type { Reservation } from "../../routes/api/reservation/+server";
  import {
    MAX_QUOTA_SESSION,
    DURATION_SESSION,
    OPEN_HOUR,
    CLOSED_HOUR,
    OPENING_DAYS,
  } from "$lib/utils";
  import {
    CalendarDaysIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
  } from "@lucide/svelte";
  import { Button } from "./ui/button";
  import AddReservationDialog from "./AddReservationDialog.svelte";
  import ResponsiveDialog from "$lib/components/ResponsiveDialog.svelte";

  let {
    data,
    selectedDate = $bindable(),
  }: { data: { data: Reservation[] }; selectedDate: Date | null } = $props();

  const hours = Array.from({ length: 24 }, (_, i) => i);
  let days = $derived.by(() => {
    return selectedDate ? [selectedDate] : [new Date()];
  });
  function getGroupedEventsForDay(date: Date) {
    const events = data.data.filter((e) => isSameDay(new Date(e.date), date));

    const grouped = new Map<string, number>();
    for (const e of events) {
      grouped.set(e.time, (grouped.get(e.time) || 0) + 1);
    }

    return Array.from(grouped.entries()).map(([time, count]) => {
      const [h, m] = time.split(":").map(Number);
      const top = `${h * 4 + (m / 60) * 4}rem`;
      const height = `${(DURATION_SESSION / 60) * 4}rem`;
      return {
        time,
        count,
        top,
        height,
        isFull: count >= MAX_QUOTA_SESSION,
      };
    });
  }

  let now = $state(new Date());

  let isAddReservationOpen = $state(false);
  let selectedTimeString = $state("");
  let selectedDateString = $state("");

  let infoDialogOpen = $state(false);
  let infoDialogTitle = $state("");
  let infoDialogDescription = $state("");

  function handleTimeClick(day: Date, hour: number) {
    const openHour = parseInt(OPEN_HOUR.split(":")[0]);
    const closedHour = parseInt(CLOSED_HOUR.split(":")[0]);
    if (hour < openHour || hour >= closedHour) {
      infoDialogTitle = "Out of Operating Hours";
      infoDialogDescription = `Please select a time between ${OPEN_HOUR} and ${CLOSED_HOUR}.`;
      infoDialogOpen = true;
      return;
    }

    selectedDateString = format(day, "yyyy-MM-dd");
    selectedTimeString = `${hour.toString().padStart(2, "0")}:00`;

    const event = getGroupedEventsForDay(day).find(
      (e) => e.time === selectedTimeString,
    );
    if (event && event.isFull) {
      infoDialogTitle = "Quota Full";
      infoDialogDescription =
        "The selected time slot is already fully booked. Please choose another time.";
      infoDialogOpen = true;
      return;
    }

    isAddReservationOpen = true;
  }

  function prev() {
    selectedDate = subDays(selectedDate || now, 1);
  }

  function next() {
    selectedDate = addDays(selectedDate || now, 1);
  }
</script>

<AddReservationDialog
  bind:open={isAddReservationOpen}
  date={selectedDateString}
  time={selectedTimeString}
/>

<ResponsiveDialog
  bind:open={infoDialogOpen}
  title={infoDialogTitle}
  description={infoDialogDescription}
>
  <div class="pt-4">
    <Button class="w-full" onclick={() => (infoDialogOpen = false)}
      >Close</Button
    >
  </div>
</ResponsiveDialog>

<div
  class="sticky lg:static top-0 z-20 flex items-center justify-between p-4 gap-4 border-b bg-background"
>
  <Button
    variant="outline"
    class="h-9"
    onclick={() => (selectedDate = new Date())}
  >
    <CalendarDaysIcon class="size-4 block md:hidden" />
    <span class="hidden md:block">Today</span>
  </Button>
  <div class="flex items-center gap-2">
    <Button variant="outline" size="icon" class="size-9" onclick={prev}>
      <ChevronLeftIcon class="size-4" />
    </Button>
    <h2
      class="text-sm font-medium text-center whitespace-nowrap overflow-hidden text-ellipsis"
    >
      {format(selectedDate || new Date(), "EEE, MMM d")}
    </h2>
    <Button variant="outline" size="icon" class="size-9" onclick={next}>
      <ChevronRightIcon class="size-4" />
    </Button>
  </div>
</div>

<div class="lg:sticky top-0 z-30 bg-background">
  <div class="flex border-b">
    <div
      class="flex items-center justify-center w-16 shrink-0 border-r bg-background"
    >
      <Button variant="ghost" size="icon" onclick={() => (selectedDate = null)}>
        <ChevronLeftIcon />
      </Button>
    </div>
    {#each days as day}
      {@const isToday = isSameDay(day, now)}
      <div class="flex-1 border-r min-w-[120px] text-center py-2 font-medium">
        {#if isToday}
          <span
            class="bg-primary text-primary-foreground px-2 py-0.5 rounded-full text-xs font-semibold"
          >
            {format(day, "EEE d")}
          </span>
        {:else}
          {format(day, "EEE d")}
        {/if}
      </div>
    {/each}
  </div>
</div>

<!-- Weekly/Daily Timeline -->
<div class="flex relative">
  <!-- Time column -->
  <div class="w-16 flex-none border-r bg-background">
    {#each hours as hour}
      <div
        class="h-16 border-b last:border-b-0 text-xs text-muted-foreground text-right pr-2 pt-1 bg-background"
      >
        {hour}:00
      </div>
    {/each}
  </div>

  <!-- Day columns -->
  <div class="flex-1 flex">
    {#each days as day}
      {@const dayEvents = getGroupedEventsForDay(day)}
      {@const isToday = isSameDay(day, now)}
      <div class="flex-1 border-r min-w-[120px] relative">
        <div class="relative">
          <!-- Today line indicator -->
          {#if isToday}
            {@const currentMinutes = now.getHours() * 60 + now.getMinutes()}
            <div
              class="absolute left-0 right-0 border-t-2 border-red-500 pointer-events-none flex items-center"
              style="top: {(currentMinutes / 60) * 4}rem;"
            ></div>
          {/if}

          <!-- Grid lines (Clickable slots) -->
          {#each hours as hour}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="h-16 border-b cursor-pointer hover:bg-accent/5 transition-colors"
              onclick={() => handleTimeClick(day, hour)}
            ></div>
          {/each}

          <!-- Events -->
          {#each dayEvents as event}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="absolute left-1 right-1 rounded p-1 text-xs text-white overflow-hidden cursor-pointer shadow-sm hover:ring-2 hover:ring-primary/50 transition-all z-10 {event.isFull
                ? 'bg-destructive hover:bg-destructive/90'
                : 'bg-primary hover:bg-primary/90'}"
              style="top: {event.top}; height: {event.height};"
              onclick={(e) => {
                e.stopPropagation();
                handleTimeClick(day, parseInt(event.time.split(":")[0]));
              }}
              title="{event.time} ({event.count}/{MAX_QUOTA_SESSION})"
            >
              <div class="font-bold truncate">{event.time}</div>
              <div class="truncate text-[10px] opacity-90">
                {event.count}/{MAX_QUOTA_SESSION} Booked
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/each}
  </div>
</div>
