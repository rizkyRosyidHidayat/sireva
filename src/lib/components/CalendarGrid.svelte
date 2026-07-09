<script lang="ts">
  import {
    format,
    isSameDay,
    startOfWeek,
    endOfWeek,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    subMonths,
    addMonths,
  } from "date-fns";
  import type { Reservation } from "../../routes/api/reservation/+server";
  import { MAX_QUOTA_SESSION, OPENING_DAYS } from "@/utils";
  import ResponsiveDialog from "./ResponsiveDialog.svelte";
  import { Button } from "./ui/button";
  import {
    CalendarDaysIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
  } from "@lucide/svelte";

  let {
    data,
    selectedDate = $bindable(),
  }: { data: { data: Reservation[] }; selectedDate: Date | null } = $props();

  let currentDate = $derived.by(() => {
    return selectedDate || new Date();
  });
  let days = $derived.by(() => {
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));
    return eachDayOfInterval({ start, end });
  });
  function getEventsForDay(date: Date): { time: string; count: number }[] {
    const events = data.data.filter((e) => isSameDay(new Date(e.date), date));

    const grouped = new Map<string, number>();
    for (const e of events) {
      grouped.set(e.time, (grouped.get(e.time) || 0) + 1);
    }

    return Array.from(grouped.entries()).map(([time, count]) => {
      return {
        time,
        count,
      };
    });
  }

  let now = $state(new Date());

  let infoDialogOpen = $state(false);
  let infoDialogTitle = $state("");
  let infoDialogDescription = $state("");
  function handleDayClick(day: Date) {
    const dayName = format(day, "EEE");
    if (!OPENING_DAYS.includes(dayName)) {
      infoDialogTitle = "Out of Opening Days";
      infoDialogDescription =
        "We are closed on this day. Please select a different day.";
      infoDialogOpen = true;
      return;
    }
    selectedDate = day;
  }

  function prev() {
    currentDate = subMonths(currentDate, 1);
  }

  function next() {
    currentDate = addMonths(currentDate, 1);
  }
</script>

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
    onclick={() => (currentDate = new Date())}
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
      {format(currentDate, "MMMM yyyy")}
    </h2>
    <Button variant="outline" size="icon" class="size-9" onclick={next}>
      <ChevronRightIcon class="size-4" />
    </Button>
  </div>
</div>

<div class="grid grid-cols-7 sticky top-0 z-20 bg-background border-b">
  {#each ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as dayName}
    <div
      class="p-2 text-center font-semibold border-r text-sm text-muted-foreground"
    >
      {dayName}
    </div>
  {/each}
</div>
<!-- Grid Content -->
<div class="grid grid-cols-1 lg:grid-cols-7">
  <!-- Day cells -->
  {#each days as day}
    {@const dayEvents = getEventsForDay(day)}
    {@const isToday = isSameDay(day, now)}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="border-b border-r min-h-[120px] p-2 flex flex-col gap-1 cursor-pointer hover:bg-accent/5 transition-colors {day.getMonth() !==
      currentDate.getMonth()
        ? 'bg-muted/30'
        : ''} "
      onclick={() => handleDayClick(day)}
    >
      <div class="flex items-center gap-2 mb-1">
        <span
          class="text-sm font-medium size-7 flex items-center justify-center {isToday
            ? 'bg-primary/10 rounded-full'
            : ''}"
        >
          {format(day, "d")}
        </span>
        <span class="lg:hidden text-sm font-medium text-muted-foreground"
          >{format(day, "EEEE")}</span
        >
      </div>

      <div class="flex-1 overflow-hidden space-y-1">
        {#each dayEvents.slice(0, 3) as event}
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="text-xs p-1 rounded truncate text-primary-foreground cursor-pointer bg-primary flex justify-between"
            title={event.time}
          >
            <b>{event.time}</b>
            {event.count}/{MAX_QUOTA_SESSION}
          </div>
        {/each}
        {#if dayEvents.length > 3}
          <button
            class="text-xs text-muted-foreground w-full text-left hover:underline px-1"
          >
            +{dayEvents.length - 3} more
          </button>
        {/if}
      </div>
    </div>
  {/each}
</div>
